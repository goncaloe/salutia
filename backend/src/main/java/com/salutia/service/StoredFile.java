package com.salutia.service;

import java.io.InputStream;

import lombok.Getter;

// Stream aberto de um objeto guardado. O contentLength vem da resposta do armazenamento
// (autoritativo, custo zero) em vez da base de dados: se a linha e o objeto divergirem,
// o Content-Length do download continua correto.
@Getter
public class StoredFile {

    private final InputStream content;
    private final long contentLength;

    public StoredFile(InputStream content, long contentLength) {
        this.content = content;
        this.contentLength = contentLength;
    }
}
