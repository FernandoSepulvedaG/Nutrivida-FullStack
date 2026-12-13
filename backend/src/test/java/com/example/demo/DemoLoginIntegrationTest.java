package com.example.demo;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/** Simula una instalacion nueva, sin variables de administrador ni clave JWT. */
@SpringBootTest(properties = {"app.admin.email=", "app.admin.password=", "app.jwt.secret-base64="})
@AutoConfigureMockMvc
@ActiveProfiles("h2")
class DemoLoginIntegrationTest {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;

    private String login(String correo) throws Exception {
        String body = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(java.util.Map.of("correo", correo, "password", "1234"))))
                .andExpect(status().isOk()).andExpect(jsonPath("$.accessToken").isNotEmpty())
                .andReturn().getResponse().getContentAsString();
        return "Bearer " + json.readTree(body).get("accessToken").asText();
    }

    @Test
    void adminDemoEnBaseNueva() throws Exception {
        String token = login("admin@nutri.cl");
        mvc.perform(get("/api/clientes").header("Authorization", token)).andExpect(status().isOk());
        mvc.perform(get("/api/mi/perfil").header("Authorization", token)).andExpect(status().isForbidden());
    }

    @Test
    void pacienteDemoEnBaseNuevaTienePerfil() throws Exception {
        String token = login("paciente@nutri.cl");
        mvc.perform(get("/api/mi/perfil").header("Authorization", token))
                .andExpect(status().isOk()).andExpect(jsonPath("$.correo").value("paciente@nutri.cl"));
        mvc.perform(get("/api/clientes").header("Authorization", token)).andExpect(status().isForbidden());
    }

    @Test
    void noAceptaPasswordIncorrectoNiRegistroCorto() throws Exception {
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content("{\"correo\":\"admin@nutri.cl\",\"password\":\"incorrecta\"}"))
                .andExpect(status().isUnauthorized());
        mvc.perform(post("/api/auth/registro").contentType(MediaType.APPLICATION_JSON)
                .content("{\"correo\":\"nuevo@example.com\",\"password\":\"1234\"}"))
                .andExpect(status().isBadRequest());
    }
    @Autowired com.example.demo.config.BootstrapDemo bootstrap;
    @Autowired org.springframework.jdbc.core.JdbcTemplate jdbc;
    @Autowired org.springframework.security.crypto.password.PasswordEncoder passwords;

    @Test
    void recuperaCuentasExistentesYPerfilSinCambiarIds() throws Exception {
        Long adminId = jdbc.queryForObject("SELECT id FROM usuario WHERE correo = ?", Long.class, "admin@nutri.cl");
        Long pacienteId = jdbc.queryForObject("SELECT id FROM usuario WHERE correo = ?", Long.class, "paciente@nutri.cl");
        Long clienteId = jdbc.queryForObject("SELECT id FROM cliente WHERE usuario_id = ?", Long.class, pacienteId);
        jdbc.update("UPDATE usuario SET password_hash = ? WHERE id IN (?, ?)", passwords.encode("Anterior1234"), adminId, pacienteId);
        jdbc.update("UPDATE cliente SET usuario_id = NULL WHERE id = ?", clienteId);
        bootstrap.run(null);
        bootstrap.run(null); // Arranque idempotente.
        login("admin@nutri.cl");
        String token = login("paciente@nutri.cl");
        mvc.perform(get("/api/mi/perfil").header("Authorization", token))
                .andExpect(status().isOk()).andExpect(jsonPath("$.id").value(clienteId.intValue()));
        org.junit.jupiter.api.Assertions.assertEquals(adminId, jdbc.queryForObject("SELECT id FROM usuario WHERE correo = ?", Long.class, "admin@nutri.cl"));
        org.junit.jupiter.api.Assertions.assertEquals(pacienteId, jdbc.queryForObject("SELECT id FROM usuario WHERE correo = ?", Long.class, "paciente@nutri.cl"));
    }

    @Test
    void loginPublicoNoFallaPorTokenAnteriorDeSwagger() throws Exception {
        mvc.perform(post("/api/auth/login").header("Authorization", "Bearer token-anterior-invalido")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"correo\":\"admin@nutri.cl\",\"password\":\"1234\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.accessToken").isNotEmpty());
        mvc.perform(get("/api/productos").header("Authorization", "Bearer token-anterior-invalido"))
                .andExpect(status().isOk());
        mvc.perform(get("/api/clientes").header("Authorization", "Bearer token-anterior-invalido"))
                .andExpect(status().isUnauthorized());
    }
}
