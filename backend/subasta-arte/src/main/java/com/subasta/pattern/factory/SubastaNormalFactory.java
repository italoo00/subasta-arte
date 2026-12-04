package com.subasta.pattern.factory;

import com.subasta.dto.SubastaRequest;
import com.subasta.entity.Obra;
import com.subasta.entity.Subasta;
import org.springframework.stereotype.Component;

@Component
public class SubastaNormalFactory implements SubastaFactory {

    @Override
    public TipoSubasta tipo() {
        return TipoSubasta.NORMAL;
    }

    @Override
    public Subasta crear(SubastaRequest solicitud, Obra obra) {
        Subasta subasta = SubastaFactory.preparar(solicitud, obra, tipo());
        subasta.setPrecioReserva(null);
        return subasta;
    }
}
