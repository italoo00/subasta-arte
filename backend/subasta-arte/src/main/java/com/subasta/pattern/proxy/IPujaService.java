package com.subasta.pattern.proxy;

public interface IPujaService {
    void realizarPuja(Long subastaId, Long usuarioId, Double monto);
}