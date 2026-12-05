package com.subasta.exception;

import org.springframework.http.HttpStatus;

public class PujaException extends RuntimeException {

    private final HttpStatus estado;

    public PujaException(String mensaje, HttpStatus estado) {
        super(mensaje);
        this.estado = estado;
    }

    public HttpStatus getEstado() {
        return estado;
    }
}