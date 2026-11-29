package com.example.demo;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import net.datafaker.Faker;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Locale;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("h2")
class AuthJwtIntegrationTest {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    private final Faker faker = new Faker(new Locale("es"));

    @Test
    void registroInicioSesionYPermisos() throws Exception {
        // DataFaker genera el nombre base del correo de prueba (UUID evita colisiones).
        String correo = faker.name().firstName().toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z]", "") + UUID.randomUUID().toString().substring(0, 8) + "@example.com";
        String registro = json.writeValueAsString(java.util.Map.of("correo", correo, "password", "Password123!"));
        mvc.perform(post("/api/auth/registro").contentType(MediaType.APPLICATION_JSON).content(registro))
                .andExpect(status().isCreated());

        String login = json.writeValueAsString(java.util.Map.of("correo", correo, "password", "Password123!"));
        String respuesta = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content(login))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        JsonNode token = json.readTree(respuesta).get("accessToken");
        assertTrue(token.asText().split("\\.").length == 3);

        mvc.perform(get("/api/productos")).andExpect(status().isOk());
        mvc.perform(post("/api/productos").contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\":\"Bloqueado\",\"price\":1}"))
                .andExpect(status().isUnauthorized());
        mvc.perform(post("/api/productos").header("Authorization", "Bearer " + token.asText())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\":\"Bloqueado\",\"price\":1}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void adminPuedeCrearProductoYTokenInvalidoNoPuede() throws Exception {
        String login = "{\"correo\":\"admin@nutrivida.local\",\"password\":\"Pruebas1234!\"}";
        String response = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content(login))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        String jwt = json.readTree(response).get("accessToken").asText();
        mvc.perform(post("/api/productos").header("Authorization", "Bearer " + jwt)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\":\"Plan JWT\",\"price\":1234}"))
                .andExpect(status().isCreated());
        mvc.perform(get("/api/clientes").header("Authorization", "Bearer token-inventado"))
                .andExpect(status().isUnauthorized());
    }
}
