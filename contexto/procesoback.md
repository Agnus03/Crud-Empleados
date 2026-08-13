# Proceso de desarrollo — Backend (API de clientes)

## Objetivo
API REST para gestionar clientes (CRUD) consumida por el frontend en React.
Persistencia en MongoDB Atlas, arquitectura por capas.

## Stack
- Java 17
- Spring Boot 4.1.0
- Spring Data MongoDB
- Spring Web MVC
- Bean Validation (jakarta)
- Maven (wrapper 3.9.16)

## Arquitectura por capas
com.crud_cliente
├── Cliente1Application.java
├── entity/Cliente.java
├── dto/ClienteRequestDto.java
├── dto/ClienteResponseDto.java
├── repository/ClienteRepository.java
├── service/ClienteService.java
├── service/impl/ClienteServiceImpl.java
├── controller/ClienteController.java
├── exception/RecursoNoEncontradoException.java
├── exception/NumeroDocumentoDuplicadoException.java
├── exception/GlobalExceptionHandler.java
└── config/CorsConfig.java

## Capas y responsabilidades
- entity: Cliente (@Document "clientes", @Id String)
- dto: ClienteRequestDto (entrada + validaciones), ClienteResponseDto (salida)
- repository: ClienteRepository extends MongoRepository<Cliente, String>
- service: ClienteService (interfaz) + ClienteServiceImpl (lógica de negocio)
- controller: ClienteController (@RestController, /api/clientes)
- exception: excepciones personalizadas + GlobalExceptionHandler (@RestControllerAdvice)
- config: CorsConfig (permite origen del frontend)

## Campos de Cliente
id, tipoDocumento, numeroDocumento, nombres, apellidos, fechaNacimiento (LocalDate),
genero, telefono, correoElectronico, direccion, departamento, ciudad, estadoCivil (Soltero/Casado/Otro),
estado (Activo/Inactivo)

## Endpoints
- POST   /api/clientes      Crear (201)
- GET    /api/clientes      Listar (opcional ?estado=)
- GET    /api/clientes/{id} Consultar uno (404 si no existe)
- PUT    /api/clientes/{id} Editar (404 / 409)
- DELETE /api/clientes/{id} Eliminar (204 / 404)

## Reglas de negocio
- tipoDocumento + numeroDocumento únicos (409 Conflicto)
- estado solo Activo/Inactivo
- Respuestas de error en formato {codigo, mensaje, timestamp}
- Manejo de 400 (validación), 404 (no encontrado), 409 (duplicado), 500 (inesperado)

## Validaciones (ClienteRequestDto)
- @NotBlank: tipoDocumento, numeroDocumento, nombres, apellidos, telefono, direccion, departamento, ciudad, estadoCivil, genero
- @Email + @NotBlank: correoElectronico
- @Past: fechaNacimiento
- @Pattern: estado, estadoCivil

## Configuración
- application.properties: conexión MongoDB Atlas (mongodb+srv://...) y puerto 8080

## Pasos de desarrollo (paso a paso)

1. **Entidad** — crear `entity/Cliente.java` con `@Document("clientes")`, `@Id` (ObjectId) y todos los campos del requerimiento (tipoDocumento, numeroDocumento, nombres, apellidos, fechaNacimiento LocalDate, genero, telefono, correoElectronico, direccion, ciudad, estado).

2. **DTOs** — crear `ClienteRequestDto` (entrada con anotaciones de validación jakarta) y `ClienteResponseDto` (salida limpia sin detalles internos). Métodos de conversión manual (sin Lombok).

3. **Repository** — crear `ClienteRepository extends MongoRepository<Cliente, String>` con consultas derivadas: `existsByTipoDocumentoAndNumeroDocumento` (unicidad) y `findByEstado` (filtro).

4. **Excepciones** — crear `RecursoNoEncontradoException` (404) y `NumeroDocumentoDuplicadoException` (409), ambas como RuntimeException.

5. **Manejo global de errores** — crear `GlobalExceptionHandler` con `@RestControllerAdvice`: responde 400 (validación `MethodArgumentNotValidException`), 404, 409 y 500, en formato `{codigo, mensaje, timestamp}`.

6. **Servicio** — crear interfaz `ClienteService` y su implementación `ClienteServiceImpl`: métodos `crear` (valida duplicado), `listar` / `listarPorEstado`, `obtenerPorId` (404 si no existe), `actualizar` (404 + duplicado) y `eliminar` (404 si no existe).

7. **Controller** — crear `ClienteController` con `@RestController @RequestMapping("/api/clientes")`: POST (201), GET, GET/{id}, PUT/{id}, DELETE/{id} (204).

8. **Config** — crear `CorsConfig` que permita el origen del frontend (http://localhost:5173) y métodos GET/POST/PUT/DELETE/OPTIONS.

9. **Verificación** — compilar con `./mvnw compile` (o STS), correr `./mvnw test`, iniciar la app con `./mvnw spring-boot:run` y probar cada endpoint con curl/Postman.

## Pruebas
- mvn test (compilación y contextLoads)
- Verificación manual del CRUD vía curl/Postman y posteriormente desde el frontend
