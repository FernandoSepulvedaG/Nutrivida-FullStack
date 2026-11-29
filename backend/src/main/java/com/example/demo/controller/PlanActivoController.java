package com.example.demo.controller;

import com.example.demo.model.Producto;
import com.example.demo.service.PacienteService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@SecurityRequirement(name = "bearerAuth")
@RequestMapping("/api/clientes/{clienteId}/planes")
public class PlanActivoController {
    private final PacienteService service;
    public PlanActivoController(PacienteService service) { this.service = service; }
    @GetMapping
    public List<Producto> listar(@PathVariable Long clienteId) { return service.planes(clienteId); }
    @PutMapping("/{productoId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void asignar(@PathVariable Long clienteId, @PathVariable Long productoId) { service.asignar(clienteId, productoId); }
    @DeleteMapping("/{productoId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void baja(@PathVariable Long clienteId, @PathVariable Long productoId) { service.baja(clienteId, productoId); }
}
