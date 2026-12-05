package com.subasta.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "pujas")

public class Puja {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Muchas pujas pertenecen a una sola subasta
    @ManyToOne
    @JoinColumn(name = "subasta_id", nullable = false)
    private Subasta subasta;

    // Muchas pujas pertenecen a un solo usuario (el postor)
    @ManyToOne
    @JoinColumn(name = "postor_id", nullable = false)
    private Usuario postor;

    @Column(nullable = false)
    private BigDecimal monto;

    @Column(nullable = false)
    private LocalDateTime fechaPuja;

    public Puja() {
    }

    // Se completa sola la fecha al guardar la puja
    @PrePersist
    public void alGuardar() {
        if (fechaPuja == null) {
            fechaPuja = LocalDateTime.now();
        }
    }

    // Getters y Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Subasta getSubasta() {
        return subasta;
    }

    public void setSubasta(Subasta subasta) {
        this.subasta = subasta;
    }

    public Usuario getPostor() {
        return postor;
    }

    public void setPostor(Usuario postor) {
        this.postor = postor;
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