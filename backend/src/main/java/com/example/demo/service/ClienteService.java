package com.example.demo.service;

import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.model.Cliente;
import com.example.demo.repository.ClienteRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ClienteService {
    private final ClienteRepository repository;

    private final com.example.demo.repository.VentaRepository ventas;
    private final com.example.demo.repository.UsuarioRepository usuarios;
    public ClienteService(ClienteRepository repository, com.example.demo.repository.VentaRepository ventas,
                          com.example.demo.repository.UsuarioRepository usuarios) {
        this.repository = repository;
        this.ventas = ventas;
        this.usuarios = usuarios;
    }

    public List<Cliente> obtenerTodos() { return repository.findAll(); }

    public Cliente buscar(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Cliente no encontrado con el ID: " + id));
    }

    public Cliente guardar(Cliente cliente) {
        cliente.setId(null);
        cliente.setUsuarioId(null);
        cliente.setCorreo(cliente.getCorreo().strip().toLowerCase(java.util.Locale.ROOT));
        return repository.save(cliente);
    }

    public Cliente actualizar(Long id, Cliente cambios) {
        Cliente actual = buscar(id);
        String correo = cambios.getCorreo().strip().toLowerCase(java.util.Locale.ROOT);
        if (actual.getUsuarioId() != null && !actual.getCorreo().equalsIgnoreCase(correo)) {
            throw new IllegalArgumentException("No se puede cambiar el correo de una cuenta vinculada");
        }
        actual.setNombre(cambios.getNombre());
        actual.setCorreo(correo);
        actual.setFechaNacimiento(cambios.getFechaNacimiento());
        actual.setTelefono(cambios.getTelefono());
        actual.setPeso(cambios.getPeso());
        actual.setEstatura(cambios.getEstatura());
        actual.setActividad(cambios.getActividad());
        actual.setRestricciones(cambios.getRestricciones());
        return repository.save(actual);
    }

    @org.springframework.transaction.annotation.Transactional
    public void eliminar(Long id) {
        Cliente cliente = buscar(id);
        if (ventas.existsByClienteId(id)) throw new org.springframework.web.server.ResponseStatusException(
                org.springframework.http.HttpStatus.CONFLICT, "El cliente tiene ventas; elimina primero esas ventas");
        Long usuarioId = cliente.getUsuarioId();
        repository.delete(cliente);
        repository.flush();
        if (usuarioId != null) usuarios.deleteById(usuarioId);
    }
}
