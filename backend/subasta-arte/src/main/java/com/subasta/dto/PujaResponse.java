package com.subasta.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class PujaResponse {

    private Long id;
    private Long subastaId;
    private Long usuarioId;
    private String username;
    private BigDecimal monto;
    private LocalDateTime fechaPuja;

    public PujaResponse() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getSubastaId() {
        return subastaId;
    }

    public void setSubastaId(Long subastaId) {
        this.subastaId = subastaId;
    }

    public Long getUsuarioId() {
        return usuarioId;
    }

    public void setUsuarioId(Long usuarioId) {
        this.usuarioId = usuarioId;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public BigDecimal getMonto() {
        return monto;
    }

    public void setMonto(BigDecimal monto) {
        this.monto = monto;
    }

    public LocalDateTime getFechaPuja() {
        return fechaPuja;
    }

    public void setFechaPuja(LocalDateTime fechaPuja) {
        this.fechaPuja = fechaPuja;
    }
}