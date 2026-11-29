package com.example.demo.service;

import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.model.Producto;
import com.example.demo.repository.ProductoRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ProductoService {
    private final ProductoRepository productoRepository;

    public ProductoService(ProductoRepository productoRepository) {
        this.productoRepository = productoRepository;
    }

    public List<Producto> obtenerTodosLosProductos() {
        return productoRepository.findAll();
    }

    public Optional<Producto> obtenerProductoPorId(Long id) {
        return productoRepository.findById(id);
    }

    public Producto buscar(Long id) {
        return obtenerProductoPorId(id)
                .orElseThrow(() -> new ResourceNotFoundException("Producto no encontrado con el ID: " + id));
    }

    public Producto guardarProducto(Producto producto) {
        producto.setId(null); // POST siempre crea uno nuevo.
        return productoRepository.save(producto);
    }

    public Producto actualizarProducto(Long id, Producto cambios) {
        Producto actual = buscar(id);
        actual.setName(cambios.getName());
        actual.setPrice(cambios.getPrice());
        actual.setCategoria(cambios.getCategoria());
        actual.setCalorias(cambios.getCalorias());
        actual.setDescripcion(cambios.getDescripcion());
        return productoRepository.save(actual);
    }

    public void eliminarProducto(Long id) {
        Producto actual = buscar(id);
        productoRepository.delete(actual);
    }

    public Producto aplicarDescuento(Long id, Double porcentajeDescuento) {
        if (porcentajeDescuento == null || porcentajeDescuento < 0 || porcentajeDescuento > 100) {
            throw new IllegalArgumentException("El porcentaje debe estar entre 0 y 100");
        }
        Producto producto = buscar(id);
        double nuevoPrecio = producto.getPrice() * (1 - porcentajeDescuento / 100);
        producto.setPrice(nuevoPrecio);
        return productoRepository.save(producto);
    }
}
