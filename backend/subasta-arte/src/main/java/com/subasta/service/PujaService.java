package com.subasta.service;

import com.subasta.dto.PujaRequest;
import com.subasta.dto.PujaResponse;
import com.subasta.entity.EstadoSubasta;
import com.subasta.entity.Puja;
import com.subasta.entity.Subasta;
import com.subasta.entity.Usuario;
import com.subasta.exception.NegocioException;
import com.subasta.exception.PujaException;
import com.subasta.pattern.observer.EventoPuja;
import com.subasta.pattern.observer.PublicadorPujas;
import com.subasta.pattern.proxy.IPujaService;
import com.subasta.pattern.strategy.SelectorEstrategiaIncremento;
import com.subasta.repository.PujaRepository;
import com.subasta.repository.SubastaRepository;
import com.subasta.repository.UsuarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class PujaService {

    private final PujaRepository pujaRepository;
    private final SubastaRepository subastaRepository;
    private final UsuarioRepository usuarioRepository;
    private final IPujaService pujaProxy; 
    private final SelectorEstrategiaIncremento selectorEstrategia; 
    private final PublicadorPujas publicadorPujas; 
    private final SubastaCicloVidaService cicloVidaService;

    public PujaService(PujaRepository pujaRepository,
            SubastaRepository subastaRepository,
            UsuarioRepository usuarioRepository,
            IPujaService pujaProxy,
            SelectorEstrategiaIncremento selectorEstrategia,
            PublicadorPujas publicadorPujas,
            SubastaCicloVidaService cicloVidaService) {
        this.pujaRepository = pujaRepository;
        this.subastaRepository = subastaRepository;
        this.usuarioRepository = usuarioRepository;
        this.pujaProxy = pujaProxy;
        this.selectorEstrategia = selectorEstrategia;
        this.publicadorPujas = publicadorPujas;
        this.cicloVidaService = cicloVidaService;
    }

    @Transactional
    public PujaResponse registrarPuja(Long subastaId, PujaRequest request) {
        // 0. Sincronizar el calendario antes de validar el estado
        cicloVidaService.sincronizarEstados();

        // 1. Datos obligatorios
        if (request.getUsuarioId() == null || request.getMonto() == null
                || request.getMonto().signum() <= 0) {
            throw new PujaException("Debes enviar usuarioId y un monto mayor a 0.",
                    HttpStatus.BAD_REQUEST);
        }

        // 2. La subasta y el usuario deben existir
        Subasta subasta = subastaRepository.findById(subastaId)
                .orElseThrow(() -> new PujaException("La subasta no existe.", HttpStatus.NOT_FOUND));
        Usuario usuario = usuarioRepository.findById(request.getUsuarioId())
                .orElseThrow(() -> new PujaException("El usuario no existe.", HttpStatus.NOT_FOUND));

        // 3. La subasta debe estar ACTIVA
        if (subasta.getEstado() != EstadoSubasta.ACTIVA) {
            throw new PujaException("La subasta no está activa. Estado actual: "
                    + subasta.getEstado(), HttpStatus.CONFLICT);
        }

        // 3.1 Quien va ganando no puede volver a pujar
        if (usuario.getId().equals(subasta.getPostorActualId())) {
            throw new PujaException(
                    "Ya tienes la puja más alta. Espera a que otro postor te supere.",
                    HttpStatus.CONFLICT);
        }

        // 4. Proxy: usuario verificado y no puja por su propia obra
        try {
            pujaProxy.realizarPuja(subastaId, usuario.getId(), request.getMonto().doubleValue());
        } catch (NegocioException e) {
            // Conserva el estado real del Proxy (400/403/404) en lugar de aplanarlo a 403
            throw new PujaException(e.getMessage(), e.getEstado());
        }

        // 5.la puja debe llegar al mínimo exigido
        BigDecimal minimo = calcularMontoMinimo(subasta);
        if (request.getMonto().compareTo(minimo) < 0) {
            throw new PujaException("La puja debe ser de al menos " + minimo + ".",
                    HttpStatus.BAD_REQUEST);
        }

        // 6. Guardar la puja 
        Long postorAnteriorId = subasta.getPostorActualId();
        BigDecimal precioAnterior = subasta.getPrecioActual();

        Puja puja = new Puja();
        puja.setSubasta(subasta);
        puja.setPostor(usuario);
        puja.setMonto(request.getMonto());
        puja = pujaRepository.save(puja);

        // 7. Observer: actualizar la subasta y avisar al superado
        publicadorPujas.notificar(new EventoPuja(puja, subasta, postorAnteriorId, precioAnterior));

        return convertirAResponse(puja);
    }

    @Transactional(readOnly = true)
    public List<PujaResponse> listarPujas(Long subastaId) {
        if (!subastaRepository.existsById(subastaId)) {
            throw new PujaException("La subasta no existe.", HttpStatus.NOT_FOUND);
        }
        return pujaRepository.findBySubastaIdOrderByMontoDesc(subastaId)
                .stream()
                .map(this::convertirAResponse)
                .toList();
    }

    private BigDecimal calcularMontoMinimo(Subasta subasta) {
        // Siempre se exige precio actual + incremento, incluso en la primera puja
        if (subasta.getTipoIncremento() == null || subasta.getValorIncremento() == null) {
            throw new PujaException("La subasta no tiene un incremento mínimo configurado.",
                    HttpStatus.CONFLICT);
        }
        try {
            return selectorEstrategia.obtener(subasta.getTipoIncremento())
                    .calculoMinimo(subasta.getPrecioActual(), subasta.getValorIncremento());
        } catch (IllegalArgumentException e) {
            throw new PujaException(e.getMessage(), HttpStatus.CONFLICT);
        }
    }

    private PujaResponse convertirAResponse(Puja puja) {
        PujaResponse response = new PujaResponse();
        response.setId(puja.getId());
        response.setSubastaId(puja.getSubasta().getId());
        response.setUsuarioId(puja.getPostor().getId());
        response.setUsername(puja.getPostor().getUsername());
        response.setMonto(puja.getMonto());
        response.setFechaPuja(puja.getFechaPuja());
        return response;
    }
}