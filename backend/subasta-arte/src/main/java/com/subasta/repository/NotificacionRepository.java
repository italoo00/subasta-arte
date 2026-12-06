package com.subasta.repository;

import com.subasta.entity.Notificacion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NotificacionRepository extends JpaRepository<Notificacion, Long> {

    // Todas las notificaciones de un usuario, la más reciente primero
    List<Notificacion> findByUsuarioIdOrderByFechaDesc(Long usuarioId);

    // Solo las que aún no leyó 
    List<Notificacion> findByUsuarioIdAndLeidaFalseOrderByFechaDesc(Long usuarioId);
}