package com.subasta.dto;

public class UsuarioResponse {

    private Long id;
    private String username;
    private String email;
    private boolean verificado;

    public UsuarioResponse() {
    }

    public UsuarioResponse(Long id, String username, String email, boolean verificado) {
        this.id = id;
        this.username = username;
        this.email = email;
        this.verificado = verificado;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public boolean isVerificado() {
        return verificado;
    }

    public void setVerificado(boolean verificado) {
        this.verificado = verificado;
    }
}