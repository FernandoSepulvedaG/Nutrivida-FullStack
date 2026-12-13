package com.example.demo.config;

import com.example.demo.model.Cliente;
import com.example.demo.model.Usuario;
import com.example.demo.repository.ClienteRepository;
import com.example.demo.repository.UsuarioRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/** Solo BD academica: reserva las dos cuentas demo y conserva los demas datos. */
@Component
@Profile({"h2", "demo"})
@Order(Ordered.HIGHEST_PRECEDENCE)
public class BootstrapDemo implements ApplicationRunner {
    private static final Logger log = LoggerFactory.getLogger(BootstrapDemo.class);
    public static final String ADMIN = "admin@nutri.cl";
    public static final String PACIENTE = "paciente@nutri.cl";
    private static final String PASSWORD = "1234";
    private final UsuarioRepository usuarios;
    private final ClienteRepository clientes;
    private final PasswordEncoder encoder;

    public BootstrapDemo(UsuarioRepository usuarios, ClienteRepository clientes, PasswordEncoder encoder) {
        this.usuarios = usuarios;
        this.clientes = clientes;
        this.encoder = encoder;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        log.warn("Modo demo local: solo usar con una base academica. Se restauran las dos cuentas de prueba.");
        asegurarCuenta(ADMIN, Usuario.Rol.ADMIN);
        Usuario paciente = asegurarCuenta(PACIENTE, Usuario.Rol.USER);
        Cliente vinculado = clientes.findByUsuarioId(paciente.getId()).orElse(null);
        if (vinculado == null) {
            Cliente cliente = clientes.findByCorreoIgnoreCase(PACIENTE).orElseGet(() -> {
                Cliente nuevo = new Cliente();
                nuevo.setNombre("Juan Pérez");
                nuevo.setCorreo(PACIENTE);
                nuevo.setPeso(70.0);
                nuevo.setEstatura(170.0);
                nuevo.setActividad("Moderado");
                nuevo.setRestricciones("Ninguna");
                return nuevo;
            });
            if (cliente.getUsuarioId() != null && !cliente.getUsuarioId().equals(paciente.getId())) {
                throw new IllegalStateException("El cliente demo esta vinculado a otra cuenta; revisar la BD sin borrar datos.");
            }
            cliente.setUsuarioId(paciente.getId());
            clientes.save(cliente);
        }
        log.info("Cuentas demo verificadas: {} (ADMIN) y {} (USER con perfil)", ADMIN, PACIENTE);
    }

    private Usuario asegurarCuenta(String correo, Usuario.Rol rol) {
        Usuario usuario = usuarios.findByCorreoIgnoreCase(correo).orElse(null);
        if (usuario == null) return usuarios.save(new Usuario(correo, encoder.encode(PASSWORD), rol));
        if (usuario.getRol() != rol) {
            throw new IllegalStateException("La cuenta demo " + correo + " tiene un rol inesperado; revisar la BD. No se cambian roles.");
        }
        if (!encoder.matches(PASSWORD, usuario.getPasswordHash())) {
            usuario.setPasswordHash(encoder.encode(PASSWORD));
            usuarios.save(usuario);
            log.info("Password de cuenta demo restaurado: {}", correo);
        }
        return usuario;
    }
}
