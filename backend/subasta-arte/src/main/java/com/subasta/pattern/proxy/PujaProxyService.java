package com.subasta.pattern.proxy;

import com.subasta.entity.Obra;
import com.subasta.entity.Subasta;
import com.subasta.entity.Usuario;
import com.subasta.repository.SubastaRepository;
import com.subasta.repository.UsuarioRepository;
import org.springframework.stereotype.Service;

@Service
public class PujaProxyService implements IPujaService {

    private final UsuarioRepository usuarioRepository;
    private final SubastaRepository subastaRepository;

    public PujaProxyService(UsuarioRepository usuarioRepository,
                            SubastaRepository subastaRepository) {
        this.usuarioRepository = usuarioRepository;
        this.subastaRepository = subastaRepository;
    }

    @Override
    public void realizarPuja(Long subastaId, Long usuarioId, Double monto) {
        // Regla 1: Validar que el usuario exista y esté verificado
        Usuario usuario = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new RuntimeException("El usuario no existe."));

        if (!usuario.isVerificado()) {
            throw new RuntimeException("Acceso denegado: El usuario debe estar verificado para poder pujar.");
        }

        // Obtener la subasta y su obra asociada
        Subasta subasta = subastaRepository.findById(subastaId)
                .orElseThrow(() -> new RuntimeException("La subasta no existe."));

        Obra obra = subasta.getObra();
        if (obra == null) {
            throw new RuntimeException("La obra de la subasta no fue encontrada.");
        }

        // Regla 2: Prohibición estricta de pujar por la propia obra
        if (obra.getPropietarioId() != null && obra.getPropietarioId().equals(usuarioId)) {
            throw new RuntimeException("Acceso denegado: No puedes pujar por tu propia obra.");
        }

        System.out.println("Proxy: Validación exitosa para el usuario " + usuarioId + " en la subasta " + subastaId);
    }
}