package com.example.demo.controller;

import com.example.demo.model.Usuario;
import com.example.demo.service.AuthService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService auth;
    private final com.example.demo.service.PacienteService pacientes;
    public AuthController(AuthService auth, com.example.demo.service.PacienteService pacientes) {
        this.auth = auth; this.pacientes = pacientes;
    }

    public record Credenciales(@NotBlank @Email String correo,
                               @NotBlank String password) { }
    public record Registro(@NotBlank @Email String correo,
                           @NotBlank @Size(min = 8, max = 72) String password,
                           @Valid PerfilRegistro perfil) { }
    public record PerfilRegistro(@NotBlank String nombre,
            java.time.LocalDate fechaNacimiento, String telefono,
            @jakarta.validation.constraints.PositiveOrZero Double peso,
            @jakarta.validation.constraints.PositiveOrZero Double estatura,
            String actividad, String restricciones) { }

    @PostMapping("/registro")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> registrar(@Valid @RequestBody Registro solicitud) {
        Usuario usuario = pacientes.registrar(solicitud.correo(), solicitud.password(), solicitud.perfil());
        return Map.of("id", usuario.getId(), "correo", usuario.getCorreo(), "rol", usuario.getRol().name());
    }

    @PostMapping("/login")
    public Map<String, Object> login(@Valid @RequestBody Credenciales solicitud) {
        return Map.of("accessToken", auth.login(solicitud.correo(), solicitud.password()),
                      "tokenType", "Bearer", "expiresIn", auth.expiracionSegundos());
    }
}
