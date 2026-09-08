package com.salutia.service;

import java.util.List;

import org.springframework.web.multipart.MultipartFile;

import com.salutia.dto.ClientDocumentDto;

public interface ClientDocumentService {

    List<ClientDocumentDto> getDocuments(Long clientId);

    ClientDocumentDto upload(Long clientId, MultipartFile file, String description);

    DocumentDownload openContent(Long clientId, Long documentId);

    void delete(Long clientId, Long documentId);
}
