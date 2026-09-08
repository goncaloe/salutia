package com.salutia.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

@RestControllerAdvice
public class GlobalExceptionHandler {

    // O Spring lança MaxUploadSizeExceededException a fazer parse do multipart, antes de
    // qualquer código nosso poder devolver um ResponseStatusException; sem handler dá 500,
    // não 413.
    @ExceptionHandler(MaxUploadSizeExceededException.class)
    @ResponseStatus(HttpStatus.PAYLOAD_TOO_LARGE)
    public void handleMaxUploadSizeExceeded(MaxUploadSizeExceededException e) {
        // Corpo vazio: o estado HTTP é a mensagem.
    }
}
