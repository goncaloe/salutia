package com.salutia.controller;

import java.nio.charset.StandardCharsets;
import java.util.List;

import org.springframework.core.io.InputStreamResource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.salutia.dto.ClientDocumentDto;
import com.salutia.service.ClientDocumentService;
import com.salutia.service.DocumentDownload;

// Controller separado e não mais quatro métodos no ClientsController: este já tem nove
// endpoints e dois colaboradores, e documentos trazem um tipo de resposta diferente
// (binário). Precedente: CardsController.
@RestController
@RequestMapping("/api/clients/{clientId}/documents")
public class ClientDocumentsController {

    private final ClientDocumentService documentService;

    public ClientDocumentsController(ClientDocumentService documentService) {
        this.documentService = documentService;
    }

    @GetMapping
    public List<ClientDocumentDto> getDocuments(@PathVariable Long clientId) {
        return documentService.getDocuments(clientId);
    }

    // @RequestParam para a descrição, não @RequestPart: o FormData.append do browser envia a
    // parte de texto sem Content-Type, e @RequestPart String rejeita-a com
    // "Content-Type 'null' is not supported".
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ClientDocumentDto upload(
            @PathVariable Long clientId,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "description", defaultValue = "") String description) {
        return documentService.upload(clientId, file, description);
    }

    // Sem @Transactional a propósito: o corpo é escrito depois de o método retornar, e uma
    // transação aberta seguraria uma ligação Hikari durante todo o download (o perfil dev tem
    // maximum-pool-size: 5). Ler a linha numa transação curta, abrir o stream fora dela.
    @GetMapping("/{documentId}/content")
    public ResponseEntity<InputStreamResource> getContent(
            @PathVariable Long clientId,
            @PathVariable Long documentId,
            @RequestParam(value = "download", defaultValue = "false") boolean download) {
        DocumentDownload file = documentService.openContent(clientId, documentId);

        // inline por omissão, ?download=true troca para attachment. O UTF-8 no filename não é
        // opcional: sem ele "Contrato Ação 2026.pdf" chega ao disco mutilado (RFC 5987).
        ContentDisposition disposition = ContentDisposition
                .builder(download ? "attachment" : "inline")
                .filename(file.getFilename(), StandardCharsets.UTF_8)
                .build();

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(file.getContentType()))
                .contentLength(file.getContentLength())
                .header(HttpHeaders.CONTENT_DISPOSITION, disposition.toString())
                .header("X-Content-Type-Options", "nosniff")
                .body(new InputStreamResource(file.getContent()));
    }

    @DeleteMapping("/{documentId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long clientId, @PathVariable Long documentId) {
        documentService.delete(clientId, documentId);
    }
}
