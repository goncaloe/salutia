package com.salutia.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.salutia.domain.Document;

public interface DocumentRepository extends JpaRepository<Document, Long> {

    // O id desempata documentos do mesmo lote, que partilham o created_at ao milissegundo.
    List<Document> findByItemTypeAndItemIdOrderByCreatedAtDescIdDesc(String itemType, Long itemId);

    // Scoping por caminho: sem autenticação, é a única barreira que impede
    // /api/clients/1/documents/999/content de servir o ficheiro do cliente 42.
    // Tem de estar na query, não num if a seguir a um findById.
    Optional<Document> findByIdAndItemTypeAndItemId(Long id, String itemType, Long itemId);
}
