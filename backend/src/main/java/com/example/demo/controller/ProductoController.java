package com.example.demo.controller;

import com.example.demo.model.Producto;
import com.example.demo.service.ProductoService;
import jakarta.validation.Valid;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/productos")
public class ProductoController {
    private final ProductoService service;

    private final com.example.demo.repository.VentaRepository ventas;
    public ProductoController(ProductoService service, com.example.demo.repository.VentaRepository ventas) {
        this.service = service; this.ventas = ventas;
    }

    @GetMapping
    public List<Producto> obtenerTodosLosProductos() { return service.obtenerTodosLosProductos(); }

    @GetMapping("/{id}")
    public Producto obtenerProductoPorId(@PathVariable Long id) { return service.buscar(id); }

    @SecurityRequirement(name = "bearerAuth")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Producto crearProducto(@Valid @RequestBody Producto producto) {
        return service.guardarProducto(producto);
    }

    @SecurityRequirement(name = "bearerAuth")
    @PutMapping("/{id}")
    public Producto actualizarProducto(@PathVariable Long id, @Valid @RequestBody Producto producto) {
        return service.actualizarProducto(id, producto);
    }

    @SecurityRequirement(name = "bearerAuth")
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminarProducto(@PathVariable Long id) {
        if (ventas.existsByProductoId(id)) throw new org.springframework.web.server.ResponseStatusException(
                HttpStatus.CONFLICT, "El producto tiene ventas; elimina primero esas ventas");
        service.eliminarProducto(id);
    }

    // Endpoint extra de la demo original.
    @SecurityRequirement(name = "bearerAuth")
    @PutMapping("/{id}/descuento")
    public Producto aplicarDescuento(@PathVariable Long id, @RequestParam Double porcentaje) {
        return service.aplicarDescuento(id, porcentaje);
    }
}
