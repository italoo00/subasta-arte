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
import java.util.Map;

@Service
public class ObraService {

    private final ObraRepository obraRepository;
    private final SubastaRepository subastaRepository;
    private final UsuarioRepository usuarioRepository;
    private final UsuarioNombreResolver usuarioNombreResolver;
    private final PermisoUsuarioService permisoUsuarioService;

    public ObraService(ObraRepository obraRepository,
                       SubastaRepository subastaRepository,
                       UsuarioRepository usuarioRepository,
                       UsuarioNombreResolver usuarioNombreResolver,
                       PermisoUsuarioService permisoUsuarioService) {
        this.obraRepository = obraRepository;
        this.subastaRepository = subastaRepository;
        this.usuarioRepository = usuarioRepository;
        this.usuarioNombreResolver = usuarioNombreResolver;
        this.permisoUsuarioService = permisoUsuarioService;
    }

    @Transactional(readOnly = true)
    public List<ObraResponse> listar() {
        List<Obra> obras = obraRepository.findAll(Sort.by(Sort.Direction.ASC, "id"));
        Map<Long, String> nombres = usuarioNombreResolver.resolver(
                obras.stream().map(Obra::getPropietarioId).toList()
        );

        return obras.stream()
                .map(obra -> ObraResponse.desde(obra, nombres.get(obra.getPropietarioId())))
                .toList();
    }

    @Transactional(readOnly = true)
    public ObraResponse obtener(Long id) {
        return aResponse(buscar(id));
    }

    @Transactional
    public ObraResponse crear(ObraRequest solicitud) {
        return crear(solicitud, null);
    }

    @Transactional
    public ObraResponse crear(ObraRequest solicitud, Long solicitanteId) {
        permisoUsuarioService.validarVerificado(
                solicitanteId,
                "Solo los usuarios verificados pueden registrar nuevas obras"
        );
        validarPropietario(solicitud.propietarioId());

        Obra obra = new Obra(
                solicitud.titulo().trim(),
                solicitud.artista().trim(),
                normalizarOpcional(solicitud.descripcion()),
                normalizarOpcional(solicitud.imagenUrl()),
                solicitud.precioBase(),
                solicitud.propietarioId()
        );

        return aResponse(obraRepository.save(obra));
    }

    @Transactional
    public ObraResponse actualizar(Long id, ObraRequest solicitud) {
        return actualizar(id, solicitud, null);
    }

    @Transactional
    public ObraResponse actualizar(Long id, ObraRequest solicitud, Long solicitanteId) {
        permisoUsuarioService.validarVerificado(
                solicitanteId,
                "Solo los usuarios verificados pueden actualizar obras"
        );
        Obra obra = buscar(id);
        validarPropietario(solicitud.propietarioId());

        obra.setTitulo(solicitud.titulo().trim());
        obra.setArtista(solicitud.artista().trim());
        obra.setDescripcion(normalizarOpcional(solicitud.descripcion()));
        obra.setImagenUrl(normalizarOpcional(solicitud.imagenUrl()));
        obra.setPrecioBase(solicitud.precioBase());
        obra.setPropietarioId(solicitud.propietarioId());

        return aResponse(obraRepository.save(obra));
    }

    @Transactional
    public void eliminar(Long id) {
        eliminar(id, null);
    }

    @Transactional
    public void eliminar(Long id, Long solicitanteId) {
        permisoUsuarioService.validarVerificado(
                solicitanteId,
                "Solo los usuarios verificados pueden eliminar obras"
        );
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

    private ObraResponse aResponse(Obra obra) {
        return ObraResponse.desde(
                obra,
                usuarioNombreResolver.resolver(obra.getPropietarioId())
        );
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
