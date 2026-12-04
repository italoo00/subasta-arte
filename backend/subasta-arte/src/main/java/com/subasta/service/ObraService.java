package com.subasta.service;

import com.subasta.dto.ObraRequest;
import com.subasta.dto.ObraResponse;
import com.subasta.entity.Obra;
import com.subasta.repository.ObraRepository;
import com.subasta.repository.SubastaRepository;
import com.subasta.repository.UsuarioRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class ObraService {

    private final ObraRepository obraRepository;
    private final SubastaRepository subastaRepository;
    private final UsuarioRepository usuarioRepository;

    public ObraService(ObraRepository obraRepository,
                       SubastaRepository subastaRepository,
                       UsuarioRepository usuarioRepository) {
        this.obraRepository = obraRepository;
        this.subastaRepository = subastaRepository;
        this.usuarioRepository = usuarioRepository;
    }

    @Transactional(readOnly = true)
    public List<ObraResponse> listar() {
        return obraRepository.findAll(Sort.by(Sort.Direction.ASC, "id"))
                .stream()
                .map(ObraResponse::desde)
                .toList();
    }

    @Transactional(readOnly = true)
    public ObraResponse obtener(Long id) {
        return ObraResponse.desde(buscar(id));
    }

    @Transactional
    public ObraResponse crear(ObraRequest solicitud) {
        validarPropietario(solicitud.propietarioId());

        Obra obra = new Obra(
                solicitud.titulo().trim(),
                solicitud.artista().trim(),
                normalizarOpcional(solicitud.descripcion()),
                normalizarOpcional(solicitud.imagenUrl()),
                solicitud.precioBase(),
                solicitud.propietarioId()
        );

        return ObraResponse.desde(obraRepository.save(obra));
    }

    @Transactional
    public ObraResponse actualizar(Long id, ObraRequest solicitud) {
        Obra obra = buscar(id);
        validarPropietario(solicitud.propietarioId());

        obra.setTitulo(solicitud.titulo().trim());
        obra.setArtista(solicitud.artista().trim());
        obra.setDescripcion(normalizarOpcional(solicitud.descripcion()));
        obra.setImagenUrl(normalizarOpcional(solicitud.imagenUrl()));
        obra.setPrecioBase(solicitud.precioBase());
        obra.setPropietarioId(solicitud.propietarioId());

        return ObraResponse.desde(obraRepository.save(obra));
    }

    @Transactional
    public void eliminar(Long id) {
        Obra obra = buscar(id);

        if (subastaRepository.existsByObraId(id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "No se puede eliminar una obra que tiene una subasta asociada"
            );
        }

        try {
            obraRepository.delete(obra);
        } catch (DataIntegrityViolationException ex) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "No se puede eliminar la obra porque tiene registros asociados",
                    ex
            );
        }
    }

    private Obra buscar(Long id) {
        return obraRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Obra no encontrada con ID: " + id
                ));
    }

    private void validarPropietario(Long propietarioId) {
        if (!usuarioRepository.existsById(propietarioId)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "El propietario indicado no existe"
            );
        }
    }

    private String normalizarOpcional(String valor) {
        if (valor == null || valor.isBlank()) {
            return null;
        }
        return valor.trim();
    }
}
