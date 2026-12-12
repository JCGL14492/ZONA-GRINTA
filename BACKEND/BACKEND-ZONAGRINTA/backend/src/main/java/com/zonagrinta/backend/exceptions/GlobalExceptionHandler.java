package com.zonagrinta.backend.exceptions;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

  @ExceptionHandler(StockInsuficienteException.class)
  public ResponseEntity<Map<String, Object>> manejarStockInsuficiente(
          StockInsuficienteException ex) {

    Map<String, Object> respuesta = new LinkedHashMap<>();

    respuesta.put("timestamp", LocalDateTime.now());
    respuesta.put("status", HttpStatus.CONFLICT.value());
    respuesta.put("error", "Conflict");
    respuesta.put("message", ex.getMessage());

    return ResponseEntity
            .status(HttpStatus.CONFLICT)
            .body(respuesta);
  }

  @ExceptionHandler(IllegalArgumentException.class)
  public ResponseEntity<Map<String, Object>> manejarArgumentoInvalido(
          IllegalArgumentException ex) {

    Map<String, Object> respuesta = new LinkedHashMap<>();

    respuesta.put("timestamp", LocalDateTime.now());
    respuesta.put("status", HttpStatus.BAD_REQUEST.value());
    respuesta.put("error", "Bad Request");
    respuesta.put("message", ex.getMessage());

    return ResponseEntity
            .status(HttpStatus.BAD_REQUEST)
            .body(respuesta);
  }
}
