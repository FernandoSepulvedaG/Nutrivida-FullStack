package com.example.demo.config;

import com.example.demo.model.Producto;
import com.example.demo.repository.ProductoRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

/** Carga inicial de planes NutriVida solo si la tabla Producto esta vacia. */
@Component
@org.springframework.boot.autoconfigure.condition.ConditionalOnProperty(name = "app.seed.demo", havingValue = "true")
public class DataLoader implements CommandLineRunner {
    private final ProductoRepository productoRepository;

    public DataLoader(ProductoRepository productoRepository) {
        this.productoRepository = productoRepository;
    }

    @Override
    public void run(String... args) {
        if (productoRepository.count() > 0) return;
        productoRepository.save(new Producto("Plan Rendimiento Deportivo", 35000,
                "Deporte", 2800, "Diseñado para atletas y deportistas de alto rendimiento."));
        productoRepository.save(new Producto("Plan Salud Metabólica", 30000,
                "Salud", 2000, "Enfocado en estabilizar niveles de glucosa y colesterol."));
        productoRepository.save(new Producto("Plan Pérdida de Peso", 28000,
                "Control Peso", 1600, "Déficit calórico estructurado sin perder masa muscular."));
        productoRepository.save(new Producto("Plan Vegetariano / Vegano", 32000,
                "Vegetariano", 2100, "Alimentación basada en plantas con adecuado aporte proteico."));
    }
}
