package com.example.demo.controller;

import com.example.demo.model.Venta;
import com.example.demo.service.VentaService;
import jakarta.validation.Valid;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@SecurityRequirement(name = "bearerAuth")
@RequestMapping("/api/ventas")
public class VentaController {
    private final VentaService service;

    public VentaController(VentaService service) { this.service = service; }

    @GetMapping
    public List<Venta> obtenerTodas() { return service.obtenerTodas(); }

    @GetMapping("/{id}")
    public Venta buscarPorId(@PathVariable Long id) { return service.buscar(id); }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Venta crear(@Valid @RequestBody Venta venta) { return service.guardar(venta); }

    @PutMapping("/{id}")
    public Venta actualizar(@PathVariable Long id, @Valid @RequestBody Venta venta) {
        return service.actualizar(id, venta);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Long id) { service.eliminar(id); }
}
