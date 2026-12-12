package com.zonagrinta.backend.entities;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

@Entity
@Table(name = "cliente")
public class Cliente {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long idCliente;

    @NotBlank(message = "El nombre del cliente es obligatorio")
    @Size(max = 50, message = "El nombre no puede superar los 50 caracteres")
    @Column(name = "nombre_cli")
    private String nombreCliente;

    @NotBlank(message = "El apellido del cliente es obligatorio")
    @Size(max = 50, message = "El apellido no puede superar los 50 caracteres")
    @Column(name = "apellido")
    private String apellido;

    @NotBlank(message = "El documento del cliente es obligatorio")
    @Size(max = 20, message = "El documento no puede superar los 20 caracteres")
    @Column(name = "documento")
    private String documento;

    @NotBlank(message = "El telefono del cliente es obligatorio")
    @Size(max = 10, message = "El telefono no puede superar los 10 caracteres")
    @Column(name = "telefono")
    private String telefono;

    @NotBlank(message = "El correo del cliente es obligatorio")
    @Email(message = "El correo debe tener un formato válido")
    @Size(max = 100, message = "El correo no puede superar los 100 caracteres")
    @Column(name = "correo")
    private String correo;

    @NotBlank(message = "La direccion del cliente es obligatoria")
    @Size(max = 150, message = "La direccion no puede superar los 150 caracteres")
    @Column(name = "direccion")
    private String direccion;

    @NotNull(message = "La ciudad del cliente es obligatoria")
    @ManyToOne(optional = false)
    @JoinColumn(name = "ciudad_id", nullable = false)
    private Ciudad ciudad;

    public Cliente() {
    }

    public Cliente(String nombreCliente, String apellido,
                   String documento, String telefono,
                   String correo, String direccion, Ciudad ciudad) {
        this.nombreCliente = nombreCliente;
        this.apellido = apellido;
        this.documento = documento;
        this.telefono = telefono;
        this.correo = correo;
        this.direccion = direccion;
        this.ciudad = ciudad;
    }

    public Long getIdCliente() {
        return idCliente;
    }

    public void setIdCliente(Long idCliente) {
        this.idCliente = idCliente;
    }

    public String getNombreCliente() {
        return nombreCliente;
    }

    public void setNombreCliente(String nombreCliente) {
        this.nombreCliente = nombreCliente;
    }

    public String getApellido() {
        return apellido;
    }

    public void setApellido(String apellido) {
        this.apellido = apellido;
    }

    public String getDocumento() {
        return documento;
    }

    public void setDocumento(String documento) {
        this.documento = documento;
    }

    public String getTelefono() {
        return telefono;
    }

    public void setTelefono(String telefono) {
        this.telefono = telefono;
    }

    public String getCorreo() {
        return correo;
    }

    public void setCorreo(String correo) {
        this.correo = correo;
    }

    public String getDireccion() {
        return direccion;
    }

    public void setDireccion(String direccion) {
        this.direccion = direccion;
    }

    public Ciudad getCiudad() {
        return ciudad;
    }

    public void setCiudad(Ciudad ciudad) {
        this.ciudad = ciudad;
    }
}
