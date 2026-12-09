package com.subasta.pattern.proxy;

import com.subasta.entity.Obra;
import com.subasta.entity.Subasta;
import com.subasta.entity.Usuario;
import com.subasta.exception.NegocioException;
import com.subasta.repository.SubastaRepository;
import com.subasta.repository.UsuarioRepository;
import org.springframework.http.HttpStatus;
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
        if (subastaId == null || usuarioId == null || monto == null || monto <= 0) {
            throw new NegocioException("Datos de puja inválidos para validar acceso.", HttpStatus.BAD_REQUEST);
        }

        // 1. Validar que el usuario exista
        Usuario usuario = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new NegocioException("El usuario no existe.", HttpStatus.NOT_FOUND));

        // 2. Validar que el usuario esté verificado
        if (!usuario.isVerificado()) {
            throw new NegocioException("Acceso denegado: el usuario debe estar verificado para pujar.", HttpStatus.FORBIDDEN);
        }

        // Obtener subasta y obra asociada
        Subasta subasta = subastaRepository.findById(subastaId)
                .orElseThrow(() -> new NegocioException("La subasta no existe.", HttpStatus.NOT_FOUND));

        Obra obra = subasta.getObra();
        if (obra == null) {
            throw new NegocioException("La obra asociada a la subasta no existe.", HttpStatus.NOT_FOUND);
        }

        // 3. Validar que el usuario no sea el dueño de la obra
        if (obra.getPropietarioId() != null && obra.getPropietarioId().equals(usuarioId)) {
            throw new NegocioException("Acceso denegado: no puedes pujar por tu propia obra.", HttpStatus.FORBIDDEN);
        }
    }
}