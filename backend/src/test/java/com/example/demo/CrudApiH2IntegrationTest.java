package com.example.demo;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc(addFilters = false)
@ActiveProfiles("h2")
class CrudApiH2IntegrationTest {
    @Autowired private MockMvc mvc;
    @Autowired private ObjectMapper mapper;

    private long idDe(MvcResult resultado) throws Exception {
        JsonNode json = mapper.readTree(resultado.getResponse().getContentAsString());
        return json.get("id").longValue();
    }

    @Test
    void flujoCrudCompletoProductoClienteVenta() throws Exception {
        MvcResult producto = mvc.perform(post("/api/productos")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\":\"Plan Test\",\"price\":20000,\"categoria\":\"Bienestar\"}"))
                .andExpect(status().isCreated()).andReturn();
        long productoId = idDe(producto);
        mvc.perform(get("/api/productos/{id}", productoId)).andExpect(status().isOk());
        mvc.perform(get("/api/productos")).andExpect(status().isOk());
        mvc.perform(put("/api/productos/{id}", productoId)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\":\"Plan Editado\",\"price\":22000}"))
                .andExpect(status().isOk());

        String correo = "test-" + UUID.randomUUID() + "@example.com";
        MvcResult cliente = mvc.perform(post("/api/clientes")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"nombre\":\"Paciente Test\",\"correo\":\"" + correo + "\"}"))
                .andExpect(status().isCreated()).andReturn();
        long clienteId = idDe(cliente);
        mvc.perform(get("/api/clientes/{id}", clienteId)).andExpect(status().isOk());
        mvc.perform(get("/api/clientes")).andExpect(status().isOk());
        mvc.perform(put("/api/clientes/{id}", clienteId)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"nombre\":\"Paciente Editado\",\"correo\":\"" + correo + "\"}"))
                .andExpect(status().isOk());

        String ventaJson = "{\"clienteId\":" + clienteId + ",\"productoId\":" + productoId + ",\"cantidad\":2}";
        MvcResult venta = mvc.perform(post("/api/ventas").contentType(MediaType.APPLICATION_JSON)
                .content(ventaJson)).andExpect(status().isCreated()).andReturn();
        long ventaId = idDe(venta);
        JsonNode resultado = mapper.readTree(venta.getResponse().getContentAsString());
        org.junit.jupiter.api.Assertions.assertEquals(44000, resultado.get("total").decimalValue().intValueExact());
        mvc.perform(get("/api/ventas")).andExpect(status().isOk());
        mvc.perform(get("/api/ventas/{id}", ventaId)).andExpect(status().isOk());
        String ventaEditada = "{\"clienteId\":" + clienteId + ",\"productoId\":" + productoId + ",\"cantidad\":3}";
        mvc.perform(put("/api/ventas/{id}", ventaId).contentType(MediaType.APPLICATION_JSON)
                .content(ventaEditada)).andExpect(status().isOk());
        mvc.perform(delete("/api/ventas/{id}", ventaId)).andExpect(status().isNoContent());
        mvc.perform(delete("/api/clientes/{id}", clienteId)).andExpect(status().isNoContent());
        mvc.perform(delete("/api/productos/{id}", productoId)).andExpect(status().isNoContent());
    }
}
