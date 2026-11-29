package com.example.demo.service;

import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.model.Producto;
import com.example.demo.model.Venta;
import com.example.demo.repository.ClienteRepository;
import com.example.demo.repository.ProductoRepository;
import com.example.demo.repository.VentaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
public class VentaService {
    private final VentaRepository ventas;
    private final ClienteRepository clientes;
    private final ProductoRepository productos;

    public VentaService(VentaRepository ventas, ClienteRepository clientes, ProductoRepository productos) {
        this.ventas = ventas;
        this.clientes = clientes;
        this.productos = productos;
    }

    public List<Venta> obtenerTodas() { return ventas.findAll(); }

    public Venta buscar(Long id) {
        return ventas.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Venta no encontrada con el ID: " + id));
    }

    private void validarYCalcular(Venta venta) {
        if (venta.getCantidad() < 1) {
            throw new IllegalArgumentException("La cantidad debe ser al menos 1");
        }
        if (venta.getClienteId() == null || !clientes.existsById(venta.getClienteId())) {
            throw new ResourceNotFoundException("Cliente inexistente: " + venta.getClienteId());
        }
        if (venta.getProductoId() == null) {
            throw new IllegalArgumentException("productoId es obligatorio");
        }
        Producto producto = productos.findById(venta.getProductoId())
                .orElseThrow(() -> new ResourceNotFoundException("Producto inexistente: " + venta.getProductoId()));
        BigDecimal precio = BigDecimal.valueOf(producto.getPrice());
        venta.setTotal(precio.multiply(BigDecimal.valueOf(venta.getCantidad()))
                .setScale(2, RoundingMode.HALF_UP));
    }

    @Transactional
    public Venta guardar(Venta nueva) {
        nueva.setId(null);
        validarYCalcular(nueva); // El cliente no decide el total; se calcula en el servidor.
        return ventas.save(nueva);
    }

    @Transactional
    public Venta actualizar(Long id, Venta cambios) {
        Venta actual = buscar(id);
        actual.setClienteId(cambios.getClienteId());
        actual.setProductoId(cambios.getProductoId());
        actual.setCantidad(cambios.getCantidad());
        validarYCalcular(actual);
        return ventas.save(actual);
    }

    public void eliminar(Long id) {
        ventas.delete(buscar(id));
    }
}
