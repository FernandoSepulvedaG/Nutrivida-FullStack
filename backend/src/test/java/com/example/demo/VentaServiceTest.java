package com.example.demo;

import com.example.demo.model.Cliente;
import com.example.demo.model.Producto;
import com.example.demo.model.Venta;
import com.example.demo.repository.ClienteRepository;
import com.example.demo.repository.ProductoRepository;
import com.example.demo.repository.VentaRepository;
import com.example.demo.service.VentaService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class VentaServiceTest {
    @Mock VentaRepository ventaRepository;
    @Mock ClienteRepository clienteRepository;
    @Mock ProductoRepository productoRepository;
    @InjectMocks VentaService ventaService;

    @Test
    void calcularTotalDesdePrecioEnBaseDeDatos() {
        Venta nueva = new Venta();
        nueva.setClienteId(1L);
        nueva.setProductoId(2L);
        nueva.setCantidad(3);
        nueva.setTotal(new BigDecimal("1.00")); // No debe confiar en este valor.
        Producto producto = new Producto("Plan Deportivo", 22000);
        producto.setId(2L);
        when(clienteRepository.existsById(1L)).thenReturn(true);
        when(productoRepository.findById(2L)).thenReturn(Optional.of(producto));
        when(ventaRepository.save(any(Venta.class))).thenAnswer(inv -> inv.getArgument(0));
        Venta guardada = ventaService.guardar(nueva);
        assertEquals(new BigDecimal("66000.00"), guardada.getTotal());
    }
}
