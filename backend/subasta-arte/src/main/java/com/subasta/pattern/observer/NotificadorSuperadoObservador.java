package com.subasta.pattern.observer;

import com.subasta.entity.Notificacion;
import com.subasta.entity.Subasta;
import com.subasta.entity.Usuario;
import com.subasta.repository.NotificacionRepository;
import com.subasta.repository.UsuarioRepository;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Component
public class NotificadorSuperadoObservador implements PujaObservador {

    private final NotificacionRepository notificacionRepository;
    private final UsuarioRepository usuarioRepository;

    public NotificadorSuperadoObservador(NotificacionRepository notificacionRepository,
                                         UsuarioRepository usuarioRepository) {
        this.notificacionRepository = notificacionRepository;
        this.usuarioRepository = usuarioRepository;
    }

    @Override
    public void alRegistrarPuja(EventoPuja evento) {
        // Si es la primera puja, no hay nadie a quien avisar
        if (evento.postorAnteriorId() == null) {
            return;
        }

        Usuario superado = usuarioRepository.findById(evento.postorAnteriorId()).orElse(null);
        if (superado == null) {
            return;
        }

        Subasta subasta = evento.subasta();
        String mensaje = "Tu puja de S/ " + formatear(evento.precioAnterior())
                + " en la subasta de \"" + subasta.getObra().getTitulo()
                + "\" fue superada con S/ " + formatear(evento.puja().getMonto()) + ".";

        Notificacion notificacion = new Notificacion();
        notificacion.setUsuario(superado);
        notificacion.setSubasta(subasta);
        notificacion.setMensaje(mensaje);
        notificacionRepository.save(notificacion);
    }

    private String formatear(BigDecimal monto) {
        return monto.setScale(2, RoundingMode.HALF_UP).toPlainString();
    }
}