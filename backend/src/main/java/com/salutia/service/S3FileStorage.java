package com.salutia.service;

import java.io.InputStream;

import org.springframework.stereotype.Component;

import com.salutia.config.StorageProperties;

import software.amazon.awssdk.core.ResponseInputStream;
import software.amazon.awssdk.core.exception.SdkException;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.core.sync.ResponseTransformer;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.GetObjectResponse;
import software.amazon.awssdk.services.s3.model.NoSuchKeyException;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

// Adaptador sobre o SDK S3. É a única classe do backend que conhece tipos da AWS: traduz
// NoSuchKeyException em StoredFileNotFoundException e qualquer falha de ligação em
// StorageUnavailableException, que o service mapeia para 404 e 503.
@Component
public class S3FileStorage implements FileStorage {

    private final S3Client s3Client;
    private final StorageProperties props;

    public S3FileStorage(S3Client s3Client, StorageProperties props) {
        this.s3Client = s3Client;
        this.props = props;
    }

    @Override
    public void put(String key, String contentType, long size, InputStream content) {
        try {
            PutObjectRequest request = PutObjectRequest.builder()
                    .bucket(props.getBucket())
                    .key(key)
                    .contentType(contentType)
                    .contentLength(size)
                    .build();
            s3Client.putObject(request, RequestBody.fromInputStream(content, size));
        } catch (SdkException e) {
            throw new StorageUnavailableException(key, e);
        }
    }

    @Override
    public StoredFile open(String key) {
        try {
            // O ResponseInputStream é fechado por quem consome o corpo (o controller escreve-o
            // na resposta). Se a linha e o objeto divergirem, o contentLength da resposta do S3
            // mantém o Content-Length do download correto.
            ResponseInputStream<GetObjectResponse> in = s3Client.getObject(
                    GetObjectRequest.builder().bucket(props.getBucket()).key(key).build(),
                    ResponseTransformer.toInputStream());
            return new StoredFile(in, in.response().contentLength());
        } catch (NoSuchKeyException e) {
            throw new StoredFileNotFoundException(key, e);
        } catch (SdkException e) {
            throw new StorageUnavailableException(key, e);
        }
    }

    @Override
    public void delete(String key) {
        try {
            s3Client.deleteObject(
                    software.amazon.awssdk.services.s3.model.DeleteObjectRequest.builder()
                            .bucket(props.getBucket()).key(key).build());
        } catch (SdkException e) {
            throw new StorageUnavailableException(key, e);
        }
    }
}
