package com.salutia.service;

// O objeto existe na linha mas o armazenamento não está acessível (S3 em baixo, rede
// indisponível). Traduz-se em 503 na fronteira.
public class StorageUnavailableException extends RuntimeException {

    public StorageUnavailableException(String key, Throwable cause) {
        super("Armazenamento indisponivel para o objeto: " + key, cause);
    }
}
