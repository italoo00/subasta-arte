package com.subasta.repository;

import com.subasta.entity.Puja;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PujaRepository extends JpaRepository<Puja, Long> {

    // Historial de pujas de una subasta, de la más alta a la más baja
    List<Puja> findBySubastaIdOrderByMontoDesc(Long subastaId);

    // La puja más alta de una subasta (puede no existir si nadie pujó)
    Optional<Puja> findTopBySubastaIdOrderByMontoDesc(Long subastaId);
}
