package com.example.demo.model;

import jakarta.persistence.*;

/** Cuenta de acceso separada de Cliente (paciente). */
@Entity
public class Usuario {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String correo;

    @Column(name = "password_hash", nullable = false)
    private String passwordHash;

    @Enumerated(EnumType.STRING)
    @org.hibernate.annotations.JdbcTypeCode(org.hibernate.type.SqlTypes.VARCHAR)
    @Column(nullable = false, length = 20)
    private Rol rol;

    public enum Rol { USER, ADMIN }

    public Usuario() { }
    public Usuario(String correo, String passwordHash, Rol rol) {
        this.correo = correo;
        this.passwordHash = passwordHash;
        this.rol = rol;
    }
    public Long getId() { return id; }
    public String getCorreo() { return correo; }
    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }
    public Rol getRol() { return rol; }
}
