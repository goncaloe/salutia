package com.salutia.service;

import java.io.InputStream;

import lombok.Getter;

// Tudo o que o controller precisa para escrever a resposta do download: stream, tamanho e
// metadados da linha.
@Getter
public class DocumentDownload {

    private final String filename;
    private final String contentType;
    private final InputStream content;
    private final long contentLength;

    public DocumentDownload(String filename, String contentType, InputStream content, long contentLength) {
        this.filename = filename;
        this.contentType = contentType;
        this.content = content;
        this.contentLength = contentLength;
    }
}
