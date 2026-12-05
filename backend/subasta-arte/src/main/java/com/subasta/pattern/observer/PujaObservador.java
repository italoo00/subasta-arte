package com.subasta.pattern.observer;

public interface PujaObservador {

    // Se ejecuta cada vez que se registra una puja válida
    void alRegistrarPuja(EventoPuja evento);
}