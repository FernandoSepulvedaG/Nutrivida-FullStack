package com.example.demo.service;

import com.example.demo.controller.AuthController.PerfilRegistro;
import com.example.demo.model.*;
import com.example.demo.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;
import java.util.Locale;

/** Funciones adicionales del Sprint 3. Los CRUD originales permanecen disponibles para ADMIN. */
@Service
public class PacienteService {
    private final AuthService auth;
    private final ClienteRepository clientes;
    private final UsuarioRepository usuarios;
    private final ProductoRepository productos;
    private final VentaRepository ventas;
    private final VentaService ventaService;
    private final ClienteService clienteService;
    private final JdbcTemplate jdbc;

    public PacienteService(AuthService auth, ClienteRepository clientes, UsuarioRepository usuarios,
            ProductoRepository productos, VentaRepository ventas, VentaService ventaService,
            ClienteService clienteService, JdbcTemplate jdbc) {
        this.auth = auth; this.clientes = clientes; this.usuarios = usuarios;
        this.productos = productos; this.ventas = ventas; this.ventaService = ventaService;
        this.clienteService = clienteService; this.jdbc = jdbc;
    }

    @Transactional
    public Usuario registrar(String correo, String password, PerfilRegistro perfil) {
        String email = correo.strip().toLowerCase(Locale.ROOT);
        if (password.getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72)
            throw new IllegalArgumentException("La contraseña no puede superar 72 bytes");
        if (clientes.existsByCorreoIgnoreCase(email))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "El correo ya está registrado como cliente; contacta al administrador");
        Usuario usuario = auth.registrar(email, password);
        Cliente cliente = new Cliente();
        cliente.setCorreo(email);
        cliente.setUsuarioId(usuario.getId());
        cliente.setNombre(perfil == null ? email : perfil.nombre().strip());
        if (perfil != null) {
            cliente.setFechaNacimiento(perfil.fechaNacimiento());
            cliente.setTelefono(perfil.telefono()); cliente.setPeso(perfil.peso());
            cliente.setEstatura(perfil.estatura()); cliente.setActividad(perfil.actividad());
            cliente.setRestricciones(perfil.restricciones());
        }
        clientes.save(cliente);
        return usuario;
    }

    public Cliente propio(Jwt jwt) {
        Object uid = jwt.getClaim("uid");
        if (!(uid instanceof Number n)) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Inicia sesión nuevamente");
        Usuario usuario = usuarios.findById(n.longValue()).filter(u -> u.getRol() == Usuario.Rol.USER && u.getCorreo().equals(jwt.getSubject()))
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Cuenta no disponible"));
        return clientes.findByUsuarioId(usuario.getId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Perfil no vinculado; contacta al administrador"));
    }

    @Transactional
    public Cliente actualizarPropio(Jwt jwt, Cliente cambios) {
        Cliente actual = propio(jwt);
        cambios.setCorreo(actual.getCorreo());
        return clienteService.actualizar(actual.getId(), cambios);
    }

    public List<Producto> planes(Long clienteId) {
        clienteService.buscar(clienteId);
        List<Long> ids = jdbc.queryForList("SELECT producto_id FROM plan_activo WHERE cliente_id = ? ORDER BY producto_id", Long.class, clienteId);
        return productos.findAllById(ids);
    }

    @Transactional
    public void asignar(Long clienteId, Long productoId) {
        clienteService.buscar(clienteId);
        if (!productos.existsById(productoId)) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Producto no encontrado");
        // MySQL y H2 en modo MySQL: inserción idempotente.
        jdbc.update("INSERT INTO plan_activo (cliente_id, producto_id) VALUES (?, ?) ON DUPLICATE KEY UPDATE producto_id = producto_id", clienteId, productoId);
    }

    @Transactional
    public void baja(Long clienteId, Long productoId) {
        clienteService.buscar(clienteId);
        jdbc.update("DELETE FROM plan_activo WHERE cliente_id = ? AND producto_id = ?", clienteId, productoId);
    }

    public List<Venta> historial(Jwt jwt) { return ventas.findAllByClienteId(propio(jwt).getId()); }
    public record Linea(@jakarta.validation.constraints.NotNull Long productoId,
                        @jakarta.validation.constraints.Min(1) int cantidad) { }

    @Transactional
    public List<Venta> comprar(Jwt jwt, List<Linea> lineas) {
        Long clienteId = propio(jwt).getId();
        return lineas.stream().map(linea -> {
            Venta venta = new Venta();
            venta.setClienteId(clienteId); venta.setProductoId(linea.productoId()); venta.setCantidad(linea.cantidad());
            Venta guardada = ventaService.guardar(venta);
            asignar(clienteId, linea.productoId());
            return guardada;
        }).toList();
    }
}
