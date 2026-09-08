package com.salutia.service;

import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

// Substituto do S3 para os testes de regras: guarda os bytes em memória e responde às mesmas
// três operações da interface. Mantém a suite de regras sem contentor LocalStack.
public class InMemoryFileStorage implements FileStorage {

    private final Map<String, byte[]> objects = new HashMap<>();

    @Override
    public void put(String key, String contentType, long size, InputStream content) {
        try {
            objects.put(key, content.readAllBytes());
        } catch (Exception e) {
            throw new IllegalStateException("Falha ao ler o conteudo do ficheiro", e);
        }
    }

    @Override
    public StoredFile open(String key) {
        byte[] bytes = objects.get(key);
        if (bytes == null) {
            throw new StoredFileNotFoundException(key);
        }
        return new StoredFile(new ByteArrayInputStream(bytes), bytes.length);
    }

    @Override
    public void delete(String key) {
        objects.remove(key);
    }

    public boolean contains(String key) {
        return objects.containsKey(key);
    }
}
