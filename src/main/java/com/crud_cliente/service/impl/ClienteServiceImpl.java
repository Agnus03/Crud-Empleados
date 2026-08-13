package com.crud_cliente.service.impl;

import com.crud_cliente.dto.ClienteRequestDto;
import com.crud_cliente.dto.ClienteResponseDto;
import com.crud_cliente.entity.Cliente;
import com.crud_cliente.exception.NumeroDocumentoDuplicadoException;
import com.crud_cliente.exception.RecursoNoEncontradoException;
import com.crud_cliente.repository.ClienteRepository;
import com.crud_cliente.service.ClienteService;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ClienteServiceImpl implements ClienteService {

    private final ClienteRepository clienteRepository;

    public ClienteServiceImpl(ClienteRepository clienteRepository) {
        this.clienteRepository = clienteRepository;
    }

    @Override
    public ClienteResponseDto crear(ClienteRequestDto dto) {
        validarUnicidad(dto.getTipoDocumento(), dto.getNumeroDocumento(), null);
        Cliente cliente = new Cliente();
        copiarCampos(cliente, dto);
        return convertir(clienteRepository.save(cliente));
    }

    @Override
    public List<ClienteResponseDto> listar() {
        return clienteRepository.findAll().stream()
                .map(this::convertir)
                .collect(Collectors.toList());
    }

    @Override
    public List<ClienteResponseDto> listarPorEstado(String estado) {
        return clienteRepository.findByEstado(estado).stream()
                .map(this::convertir)
                .collect(Collectors.toList());
    }

    @Override
    public ClienteResponseDto obtenerPorId(String id) {
        return convertir(obtenerEntidad(id));
    }

    @Override
    public ClienteResponseDto actualizar(String id, ClienteRequestDto dto) {
        Cliente cliente = obtenerEntidad(id);
        validarUnicidad(dto.getTipoDocumento(), dto.getNumeroDocumento(), id);
        copiarCampos(cliente, dto);
        return convertir(clienteRepository.save(cliente));
    }

    @Override
    public void eliminar(String id) {
        clienteRepository.delete(obtenerEntidad(id));
    }

    private Cliente obtenerEntidad(String id) {
        return clienteRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Cliente con id " + id + " no encontrado"));
    }

    private void validarUnicidad(String tipoDocumento, String numeroDocumento, String idActual) {
        boolean existe = (idActual == null)
                ? clienteRepository.existsByTipoDocumentoAndNumeroDocumento(tipoDocumento, numeroDocumento)
                : clienteRepository.existsByTipoDocumentoAndNumeroDocumentoAndIdNot(tipoDocumento, numeroDocumento, idActual);
        if (existe) {
            throw new NumeroDocumentoDuplicadoException(
                    "Ya existe un cliente con tipo de documento " + tipoDocumento + " y número " + numeroDocumento);
        }
    }

    private void copiarCampos(Cliente cliente, ClienteRequestDto dto) {
        cliente.setTipoDocumento(dto.getTipoDocumento());
        cliente.setNumeroDocumento(dto.getNumeroDocumento());
        cliente.setNombres(dto.getNombres());
        cliente.setApellidos(dto.getApellidos());
        cliente.setFechaNacimiento(dto.getFechaNacimiento());
        cliente.setGenero(dto.getGenero());
        cliente.setTelefono(dto.getTelefono());
        cliente.setCorreoElectronico(dto.getCorreoElectronico());
        cliente.setDireccion(dto.getDireccion());
        cliente.setDepartamento(dto.getDepartamento());
        cliente.setCiudad(dto.getCiudad());
        cliente.setEstadoCivil(dto.getEstadoCivil());
        cliente.setEstado(dto.getEstado());
    }

    private ClienteResponseDto convertir(Cliente cliente) {
        ClienteResponseDto dto = new ClienteResponseDto();
        dto.setId(cliente.getId());
        dto.setTipoDocumento(cliente.getTipoDocumento());
        dto.setNumeroDocumento(cliente.getNumeroDocumento());
        dto.setNombres(cliente.getNombres());
        dto.setApellidos(cliente.getApellidos());
        dto.setFechaNacimiento(cliente.getFechaNacimiento());
        dto.setGenero(cliente.getGenero());
        dto.setTelefono(cliente.getTelefono());
        dto.setCorreoElectronico(cliente.getCorreoElectronico());
        dto.setDireccion(cliente.getDireccion());
        dto.setDepartamento(cliente.getDepartamento());
        dto.setCiudad(cliente.getCiudad());
        dto.setEstadoCivil(cliente.getEstadoCivil());
        dto.setEstado(cliente.getEstado());
        return dto;
    }
}
