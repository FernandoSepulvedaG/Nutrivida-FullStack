package com.example.demo.repository;

import com.example.demo.model.Cliente;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ClienteRepository extends JpaRepository<Cliente, Long> {
    java.util.Optional<Cliente> findByUsuarioId(Long usuarioId);
    boolean existsByCorreoIgnoreCase(String correo);
}
