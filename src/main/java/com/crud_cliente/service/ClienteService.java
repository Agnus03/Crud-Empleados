package com.crud_cliente.service;

import com.crud_cliente.dto.ClienteRequestDto;
import com.crud_cliente.dto.ClienteResponseDto;

import java.util.List;

public interface ClienteService {

    ClienteResponseDto crear(ClienteRequestDto dto);

    List<ClienteResponseDto> listar();

    List<ClienteResponseDto> listarPorEstado(String estado);

    ClienteResponseDto obtenerPorId(String id);

    ClienteResponseDto actualizar(String id, ClienteRequestDto dto);

    void eliminar(String id);
}
