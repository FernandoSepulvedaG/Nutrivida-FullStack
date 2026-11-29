package com.example.demo.controller;

import com.example.demo.model.*;
import com.example.demo.service.PacienteService;
import com.example.demo.service.PacienteService.Linea;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@SecurityRequirement(name = "bearerAuth")
@RequestMapping("/api/mi")
public class PacienteController {
    private final PacienteService service;
    public PacienteController(PacienteService service) { this.service = service; }
    @GetMapping("/perfil")
    public Cliente perfil(@AuthenticationPrincipal Jwt jwt) { return service.propio(jwt); }
    @PutMapping("/perfil")
    public Cliente actualizar(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody Cliente cambios) { return service.actualizarPropio(jwt, cambios); }
    @GetMapping("/planes")
    public List<Producto> planes(@AuthenticationPrincipal Jwt jwt) { return service.planes(service.propio(jwt).getId()); }
    @DeleteMapping("/planes/{productoId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void baja(@AuthenticationPrincipal Jwt jwt, @PathVariable Long productoId) { service.baja(service.propio(jwt).getId(), productoId); }
    @GetMapping("/ventas")
    public List<Venta> ventas(@AuthenticationPrincipal Jwt jwt) { return service.historial(jwt); }
    public record Compra(
            @NotEmpty @Size(max = 100)
            List<@NotNull @Valid Linea> lineas
    ) { }
    @PostMapping("/compras")
    @ResponseStatus(HttpStatus.CREATED)
    public List<Venta> compra(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody Compra compra) { return service.comprar(jwt, compra.lineas()); }
}
