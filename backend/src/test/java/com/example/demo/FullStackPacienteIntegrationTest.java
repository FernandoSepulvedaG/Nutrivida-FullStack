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
import java.util.Map;
import java.util.UUID;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("h2")
class FullStackPacienteIntegrationTest {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    private static final String PASSWORD = "Paciente123!";

    private String registrar() throws Exception {
        String correo = "paciente-" + UUID.randomUUID() + "@example.com";
        String datos = json.writeValueAsString(Map.of("correo", correo, "password", PASSWORD,
                "perfil", Map.of("nombre", "Paciente de prueba", "peso", 70, "estatura", 170, "fechaNacimiento", "1995-05-12")));
        mvc.perform(post("/api/auth/registro").contentType(MediaType.APPLICATION_JSON).content(datos)).andExpect(status().isCreated());
        return login(correo, PASSWORD);
    }
    private String login(String correo, String password) throws Exception {
        String body = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("correo", correo, "password", password))))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        return "Bearer " + json.readTree(body).get("accessToken").asText();
    }
    private JsonNode getJson(String url, String token) throws Exception {
        return json.readTree(mvc.perform(get(url).header("Authorization", token)).andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString());
    }

    @Test
    void registroCompraYPropiedadConJwt() throws Exception {
        String token = registrar(); String segundo = registrar();
        JsonNode perfil = getJson("/api/mi/perfil", token);
        assertEquals("Paciente de prueba", perfil.get("nombre").asText());
        assertEquals("1995-05-12", perfil.get("fechaNacimiento").asText());
        assertNotEquals(perfil.get("id").asLong(), getJson("/api/mi/perfil", segundo).get("id").asLong());
        String admin = login("admin@nutrivida.local", "Pruebas1234!");
        JsonNode productos = getJson("/api/productos", admin);
        long id = productos.get(0).get("id").asLong();
        double precio = productos.get(0).get("price").asDouble();
        String compra = "{\"lineas\":[{\"productoId\":" + id + ",\"cantidad\":2,\"clienteId\":9999,\"total\":1}]}";
        String respuesta = mvc.perform(post("/api/mi/compras").header("Authorization", token).contentType(MediaType.APPLICATION_JSON).content(compra))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        JsonNode venta = json.readTree(respuesta).get(0);
        assertEquals(perfil.get("id").asLong(), venta.get("clienteId").asLong());
        assertEquals(precio * 2, venta.get("total").asDouble(), 0.001);
        assertEquals(1, getJson("/api/mi/ventas", token).size());
        assertEquals(0, getJson("/api/mi/ventas", segundo).size());
        assertEquals(1, getJson("/api/mi/planes", token).size());
        mvc.perform(get("/api/clientes").header("Authorization", token)).andExpect(status().isForbidden());
        mvc.perform(get("/api/ventas").header("Authorization", token)).andExpect(status().isForbidden());
        mvc.perform(get("/api/mi/perfil")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/mi/perfil").header("Authorization", admin)).andExpect(status().isForbidden());
        mvc.perform(delete("/api/mi/planes/{id}", id).header("Authorization", token)).andExpect(status().isNoContent());
        assertEquals(0, getJson("/api/mi/planes", token).size());
        assertEquals(1, getJson("/api/mi/ventas", token).size());
    }

    @Test
    void compraInvalidaNoGuardaParcialmente() throws Exception {
        String token = registrar();
        long id = getJson("/api/productos", token).get(0).get("id").asLong();
        String compra = "{\"lineas\":[{\"productoId\":" + id + ",\"cantidad\":1},{\"productoId\":9223372036854775807,\"cantidad\":1}]}";
        mvc.perform(post("/api/mi/compras").header("Authorization", token).contentType(MediaType.APPLICATION_JSON).content(compra))
                .andExpect(status().isNotFound());
        assertEquals(0, getJson("/api/mi/ventas", token).size());
        assertEquals(0, getJson("/api/mi/planes", token).size());
    }
}
