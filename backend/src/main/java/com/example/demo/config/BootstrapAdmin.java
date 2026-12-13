package com.example.demo.config;

import com.example.demo.model.Usuario;
import com.example.demo.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.util.StringUtils;
import org.springframework.core.env.Environment;
import org.springframework.core.env.Profiles;

import java.util.Locale;

@Configuration
public class BootstrapAdmin {
    @Bean
    ApplicationRunner crearAdminSiNoExiste(
            UsuarioRepository usuarios, PasswordEncoder encoder, Environment environment,
            @Value("${app.admin.email:}") String email,
            @Value("${app.admin.password:}") String password) {
        return args -> {
            if (environment.acceptsProfiles(Profiles.of("demo", "h2"))
                    && (!StringUtils.hasText(email) || BootstrapDemo.ADMIN.equalsIgnoreCase(email.strip()))) return;
            if (!StringUtils.hasText(email) && !StringUtils.hasText(password)) return;
            if (!StringUtils.hasText(email) || !StringUtils.hasText(password) || password.length() < 8) {
                throw new IllegalStateException("Define ADMIN_EMAIL y ADMIN_PASSWORD (minimo 8 caracteres), o deja ambos vacios");
            }
            String correo = email.strip().toLowerCase(Locale.ROOT);
            // No elevar permisos de un usuario que ya exista con ese correo.
            usuarios.findByCorreo(correo).ifPresentOrElse(
                    existente -> { if (existente.getRol() != Usuario.Rol.ADMIN)
                        throw new IllegalStateException("El correo de ADMIN_EMAIL ya pertenece a un usuario normal"); },
                    () -> usuarios.save(new Usuario(correo, encoder.encode(password), Usuario.Rol.ADMIN)));
        };
    }
}
