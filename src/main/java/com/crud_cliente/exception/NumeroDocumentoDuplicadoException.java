package com.crud_cliente.exception;

public class NumeroDocumentoDuplicadoException extends RuntimeException {

    public NumeroDocumentoDuplicadoException(String mensaje) {
        super(mensaje);
    }
}
