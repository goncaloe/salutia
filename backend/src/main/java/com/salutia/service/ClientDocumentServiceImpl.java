package com.salutia.service;

import java.io.InputStream;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.salutia.config.StorageProperties;
import com.salutia.domain.Document;
import com.salutia.dto.ClientDocumentDto;
import com.salutia.repository.ClientRepository;
import com.salutia.repository.DocumentRepository;

@Service
public class ClientDocumentServiceImpl implements ClientDocumentService {

    private static final int MAX_TEXT_LENGTH = 255;

    // Lista branca por extensão, nunca pelo Content-Type declarado pelo browser: um .docx
    // chega como application/octet-stream em muitas máquinas Windows, e o cabeçalho é
    // controlado pelo cliente. O MIME gravado sai sempre deste mapa - como ninguém consegue
    // introduzir text/html, fecha-se um XSS armazenado servido a partir da nossa origem.
    private static final Map<String, String> EXTENSION_CONTENT_TYPES = Map.ofEntries(
            Map.entry("pdf", "application/pdf"),
            Map.entry("jpg", "image/jpeg"),
            Map.entry("jpeg", "image/jpeg"),
            Map.entry("png", "image/png"),
            Map.entry("webp", "image/webp"),
            Map.entry("docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"),
            Map.entry("xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"),
            Map.entry("odt", "application/vnd.oasis.opendocument.text"),
            Map.entry("ods", "application/vnd.oasis.opendocument.spreadsheet"),
            Map.entry("txt", "text/plain"),
            Map.entry("csv", "text/csv"));

    private final ClientRepository clientRepository;
    private final DocumentRepository documentRepository;
    private final FileStorage fileStorage;
    private final StorageProperties storageProperties;

    public ClientDocumentServiceImpl(ClientRepository clientRepository,
            DocumentRepository documentRepository, FileStorage fileStorage,
            StorageProperties storageProperties) {
        this.clientRepository = clientRepository;
        this.documentRepository = documentRepository;
        this.fileStorage = fileStorage;
        this.storageProperties = storageProperties;
    }

    @Override
    public List<ClientDocumentDto> getDocuments(Long clientId) {
        requireClient(clientId);
        return documentRepository
                .findByItemTypeAndItemIdOrderByCreatedAtDescIdDesc(Document.ITEM_TYPE_CLIENT, clientId)
                .stream()
                .map(this::toDto)
                .toList();
    }

    @Override
    public ClientDocumentDto upload(Long clientId, MultipartFile file, String description) {
        requireClient(clientId);

        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ficheiro vazio");
        }

        String filename = file.getOriginalFilename();
        String extension = extensionOf(filename);
        String contentType = EXTENSION_CONTENT_TYPES.get(extension);
        if (contentType == null) {
            throw new ResponseStatusException(HttpStatus.UNSUPPORTED_MEDIA_TYPE,
                    "Tipo de ficheiro não suportado");
        }

        if (file.getSize() > storageProperties.getMaxFileSize().toBytes()) {
            throw new ResponseStatusException(HttpStatus.PAYLOAD_TOO_LARGE,
                    "Ficheiro acima do limite de 10 MB");
        }

        if (filename == null || filename.length() > MAX_TEXT_LENGTH) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Nome do ficheiro acima do limite de 255 caracteres");
        }
        if (description != null && description.length() > MAX_TEXT_LENGTH) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Descrição acima do limite de 255 caracteres");
        }

        // O UUID elimina colisões; a extensão mantém o objeto legível na consola do S3. O nome
        // original nunca entra na chave, o que elimina path traversal, acentos e limites de
        // comprimento, e permite que dois contrato.pdf coexistam.
        String key = "clients/" + clientId + "/" + UUID.randomUUID() + "." + extension;

        try (InputStream content = file.getInputStream()) {
            fileStorage.put(key, contentType, file.getSize(), content);
        } catch (StorageUnavailableException e) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Armazenamento de ficheiros indisponível", e);
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR,
                    "Não foi possível guardar o ficheiro", e);
        }

        Document document = new Document();
        document.setFilename(filename);
        document.setPath(key);
        document.setContentType(contentType);
        document.setSizeBytes(file.getSize());
        document.setDescription(description == null ? "" : description);
        document.setItemType(Document.ITEM_TYPE_CLIENT);
        document.setItemId(clientId);
        // O DEFAULT now() da coluna não salva: o Hibernate lista sempre todas as colunas no
        // INSERT, e um createdAt nulo viola o NOT NULL. Mesmo padrão de ClientServiceImpl.
        document.setCreatedAt(OffsetDateTime.now());
        documentRepository.save(document);

        return toDto(document);
    }

    @Override
    public DocumentDownload openContent(Long clientId, Long documentId) {
        Document document = requireDocument(clientId, documentId);

        StoredFile stored;
        try {
            stored = fileStorage.open(document.getPath());
        } catch (StoredFileNotFoundException e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND,
                    "Ficheiro não encontrado no armazenamento", e);
        } catch (StorageUnavailableException e) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Armazenamento de ficheiros indisponível", e);
        }

        return new DocumentDownload(document.getFilename(), document.getContentType(),
                stored.getContent(), stored.getContentLength());
    }

    @Override
    public void delete(Long clientId, Long documentId) {
        Document document = requireDocument(clientId, documentId);

        // Primeiro o objeto, depois a linha: pela ordem inversa, uma falha no armazenamento
        // deixava a linha apagada e o objeto órfão, impossível de limpar pela aplicação.
        try {
            fileStorage.delete(document.getPath());
        } catch (StorageUnavailableException e) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Armazenamento de ficheiros indisponível", e);
        }

        documentRepository.delete(document);
    }

    private void requireClient(Long clientId) {
        if (!clientRepository.existsById(clientId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Cliente não encontrado");
        }
    }

    private Document requireDocument(Long clientId, Long documentId) {
        return documentRepository
                .findByIdAndItemTypeAndItemId(documentId, Document.ITEM_TYPE_CLIENT, clientId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Documento não encontrado"));
    }

    private String extensionOf(String filename) {
        if (filename == null) {
            return "";
        }
        int dot = filename.lastIndexOf('.');
        if (dot < 0 || dot == filename.length() - 1) {
            return "";
        }
        return filename.substring(dot + 1).toLowerCase(Locale.ROOT);
    }

    private ClientDocumentDto toDto(Document document) {
        return new ClientDocumentDto(
                document.getId(),
                document.getFilename(),
                document.getDescription(),
                document.getContentType(),
                document.getSizeBytes(),
                document.getCreatedAt());
    }
}
