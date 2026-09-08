package com.salutia.service;

import java.io.InputStream;

// Casa de ficheiros. A interface existe para os testes de regras correm contra uma
// implementação em memória (rápida, sem contentor) e para os tipos do SDK ficarem fora
// da camada de negócio - ver S3FileStorage.
public interface FileStorage {

    void put(String key, String contentType, long size, InputStream content);

    StoredFile open(String key);

    void delete(String key);
}
