package com.subasta.service;

import com.subasta.dto.SubastaRequest;
import com.subasta.dto.SubastaResponse;
import com.subasta.entity.EstadoSubasta;
import com.subasta.entity.Obra;
import com.subasta.entity.Subasta;
import com.subasta.pattern.factory.SelectorSubastaFactory;
import com.subasta.pattern.factory.TipoSubasta;
import com.subasta.repository.ObraRepository;
import com.subasta.repository.SubastaRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;
import java.util.Locale;

@Service
public class SubastaService {

    private final SubastaRepository subastaRepository;
    private final ObraRepository obraRepository;
    private final SelectorSubastaFactory selectorFactory;

    public SubastaService(SubastaRepository subastaRepository,
                          ObraRepository obraRepository,
                          SelectorSubastaFactory selectorFactory) {
        this.subastaRepository = subastaRepository;
        this.obraRepository = obraRepository;
        this.selectorFactory = selectorFactory;
    }

    @Transactional(readOnly = true)
    public List<SubastaResponse> listar(EstadoSubasta estado) {
        List<Subasta> subastas = estado == null
                ? subastaRepository.findAll(Sort.by(Sort.Direction.ASC, "id"))
                : subastaRepository.findByEstado(estado);

        return subastas.stream()
                .map(SubastaResponse::desde)
                .toList();
    }

    @Transactional(readOnly = true)
    public SubastaResponse obtener(Long id) {
        return SubastaResponse.desde(buscar(id));
    }

    @Transactional
    public SubastaResponse crear(SubastaRequest solicitud) {
        Obra obra = buscarObra(solicitud.obraId());

        if (subastaRepository.existsByObraId(obra.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "La obra ya tiene una subasta asociada"
            );
        }

        TipoSubasta tipo = validar(solicitud, obra);
        Subasta subasta = selectorFactory.obtener(tipo).crear(solicitud, obra);

        return SubastaResponse.desde(subastaRepository.save(subasta));
    }

    @Transactional
    public SubastaResponse actualizar(Long id, SubastaRequest solicitud) {
        Subasta subasta = buscar(id);

        if (subasta.getEstado() != EstadoSubasta.PROGRAMADA) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Solo se puede editar una subasta en estado PROGRAMADA"
            );
        }

        if (!subasta.getObra().getId().equals(solicitud.obraId())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "No se puede cambiar la obra de una subasta existente"
            );
        }

        Obra obra = subasta.getObra();
        TipoSubasta tipo = validar(solicitud, obra);

        subasta.setFechaInicio(solicitud.fechaInicio());
        subasta.setFechaFin(solicitud.fechaFin());
        subasta.setTipoSubasta(tipo.name());
        subasta.setPrecioReserva(tipo == TipoSubasta.RESERVA ? solicitud.precioReserva() : null);
        subasta.setTipoIncremento(normalizarTipoIncremento(solicitud.tipoIncremento()));
        subasta.setValorIncremento(solicitud.valorIncremento());

        return SubastaResponse.desde(subastaRepository.save(subasta));
    }

    @Transactional
    public void eliminar(Long id) {
        Subasta subasta = buscar(id);

        if (subasta.getEstado() != EstadoSubasta.PROGRAMADA) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Solo se puede eliminar una subasta en estado PROGRAMADA"
            );
        }

        try {
            subastaRepository.delete(subasta);
        } catch (DataIntegrityViolationException ex) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "No se puede eliminar la subasta porque tiene pujas asociadas",
                    ex
            );
        }
    }

    private TipoSubasta validar(SubastaRequest solicitud, Obra obra) {
        if (!solicitud.fechaFin().isAfter(solicitud.fechaInicio())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La fecha de fin debe ser posterior a la fecha de inicio"
            );
        }

        TipoSubasta tipo;
        try {
            tipo = TipoSubasta.desde(solicitud.tipoSubasta());
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, ex.getMessage(), ex);
        }

        if (tipo == TipoSubasta.RESERVA) {
            if (solicitud.precioReserva() == null) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "El precio de reserva es obligatorio para una subasta con reserva"
                );
            }
            if (solicitud.precioReserva().compareTo(BigDecimal.ZERO) < 0) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "El precio de reserva no puede ser negativo"
                );
            }
            if (solicitud.precioReserva().compareTo(obra.getPrecioBase()) < 0) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "El precio de reserva no puede ser menor que el precio base de la obra"
                );
            }
        } else if (solicitud.precioReserva() != null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Una subasta NORMAL no debe tener precio de reserva"
            );
        }

        String tipoIncremento = normalizarTipoIncremento(solicitud.tipoIncremento());
        if (!tipoIncremento.equals("FIJO") && !tipoIncremento.equals("PORCENTUAL")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Tipo de incremento no válido. Use FIJO o PORCENTUAL"
            );
        }

        return tipo;
    }

    private Subasta buscar(Long id) {
        return subastaRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Subasta no encontrada con ID: " + id
                ));
    }

    private Obra buscarObra(Long obraId) {
        return obraRepository.findById(obraId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Obra no encontrada con ID: " + obraId
                ));
    }

    private String normalizarTipoIncremento(String tipoIncremento) {
        return tipoIncremento.trim().toUpperCase(Locale.ROOT);
    }
}
