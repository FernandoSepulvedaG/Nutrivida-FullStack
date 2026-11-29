package com.example.demo;

import com.example.demo.model.Producto;
import com.example.demo.repository.ProductoRepository;
import com.example.demo.service.ProductoService;
import net.datafaker.Faker;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Locale;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProductoFakerServiceTest {
    @Mock ProductoRepository repo;
    @InjectMocks ProductoService servicio;
    Faker fake = new Faker(new Locale("es"));

    @Test
    void guardaUnProductoConNombreFicticio() {
        String titulo = "Plan " + fake.food().ingredient();
        Producto entrada = new Producto(titulo, 24000);
        when(repo.save(any(Producto.class))).thenAnswer(inv -> inv.getArgument(0));
        Producto guardado = servicio.guardarProducto(entrada);
        assertEquals(titulo, guardado.getName());
        assertEquals(24000, guardado.getPrice());
        verify(repo, times(1)).save(any(Producto.class));
    }
}
