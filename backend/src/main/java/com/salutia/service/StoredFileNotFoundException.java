package com.salutia.service;

// A chave existe na base de dados mas o objeto não existe no armazenamento.
public class StoredFileNotFoundException extends RuntimeException {

    public StoredFileNotFoundException(String key) {
        super("Objeto nao encontrado no armazenamento: " + key);
    }

    public StoredFileNotFoundException(String key, Throwable cause) {
        super("Objeto nao encontrado no armazenamento: " + key, cause);
    }
}
