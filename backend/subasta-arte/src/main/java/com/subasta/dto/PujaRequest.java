package com.subasta.dto;

import java.math.BigDecimal;

public class PujaRequest {

    private Long usuarioId;
    private BigDecimal monto;

    public PujaRequest() {
    }

    public Long getUsuarioId() {
        return usuarioId;
    }

    public void setUsuarioId(Long usuarioId) {
        this.usuarioId = usuarioId;
    }

    public BigDecimal getMonto() {
        return monto;
    }

    public void setMonto(BigDecimal monto) {
        this.monto = monto;
    }
}