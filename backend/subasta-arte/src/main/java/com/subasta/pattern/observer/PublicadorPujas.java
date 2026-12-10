package com.subasta.pattern.observer;

import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class PublicadorPujas {

    private final List<PujaObservador> observadores;

    // Spring entrega aquí TODAS las clases que implementan PujaObservador
    public PublicadorPujas(List<PujaObservador> observadores) {
        this.observadores = observadores;
    }

    public void notificar(EventoPuja evento) {
        for (PujaObservador observador : observadores) {
            observador.alRegistrarPuja(evento);
        }
    }
}