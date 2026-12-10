# 🎨 Subasta de Obras de Arte

**Proyecto de Software — Patrones de Diseño**

Aplicación web para la gestión, publicación y puja de obras de arte en tiempo real, implementando patrones de diseño creacionales, estructurales y de comportamiento.

---

## 1. Integrantes y Distribución

| Integrante | Rama | Módulo / Responsabilidad | Patrones Implementados |
| :--- | :--- | :--- | :--- |
| **Italo** | `feature/subastas` | Entidades base (`Obra`, `Subasta`), gestión de obras/subastas y estructura base del frontend. | **Factory** (subastas normales y con precio de reserva) |
| **Antonio** | `feature/usuarios` | Gestión de usuarios, login, verificación y ciclo de vida de las subastas. | **Proxy** (control de acceso a pujas) y **State** (`Programada → Activa → Cerrada → Adjudicada`) |
| **Jhairo** | `feature/pujas` | Sistema de pujas, cálculo de incrementos mínimos y actualización en pantalla. | **Strategy** (incremento fijo o porcentual) y **Observer** (notificaciones y actualización de precio) |

---

## 2. Tecnologías

* **Backend:** Java / Spring Boot *(ajusta la versión si aplica)*
* **Frontend:** React, React Router y Hooks
* **Control de Versiones:** Git & GitHub (Flujo basado en `main` ← `dev` ← `feature/*`)

---

## 3. Estructura del Repositorio

```text
DS/
├── backend/subasta-arte/    # API REST en Spring Boot (config, controller, dto, entity, exception, pattern, repository, service)
├── frontend/                # Interfaz web en React + Vite + React Router
├── database/
│   └── subasta_arte.sql     # Script de base de datos MySQL 8 (XAMPP)
└── README.md                # Documentación general del proyecto
```

---

## 4. Base de datos (MySQL 8 · XAMPP)

La aplicación usa MySQL 8 en `localhost:3306` con la base `subasta_arte`.

1. Iniciar **MySQL** desde el panel de XAMPP.
2. Abrir phpMyAdmin o la consola de MySQL.
3. Importar el script:

```bash
mysql -u root < database/subasta_arte.sql
```

También se puede importar `database/subasta_arte.sql` desde phpMyAdmin.

Para cargar los datos iniciales de la demo (usuarios y obras con imágenes; la sala de subastas queda vacía para crearlas en vivo):

```bash
mysql -u root subasta_arte < backend/subasta-arte/src/main/resources/seed.sql
```

El script `seed.sql` limpia todas las tablas, reinicia sus `AUTO_INCREMENT` e inserta únicamente usuarios y obras. Las subastas, pujas y notificaciones se generan durante la demostración. Úsalo solo en desarrollo.

La conexión se configura en `backend/subasta-arte/src/main/resources/application.properties`:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/subasta_arte?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=America/Lima&characterEncoding=UTF-8
spring.datasource.username=${DB_USER:root}
spring.datasource.password=${DB_PASSWORD:}
```

Si tu instalación de MySQL tiene contraseña, define las variables de entorno `DB_USER` y `DB_PASSWORD` antes de iniciar el backend.

---

## 5. Ejecución

Backend:

```bash
cd backend/subasta-arte
./mvnw spring-boot:run
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

El frontend queda disponible en `http://localhost:5173` y consume la API en `http://localhost:8080/api`.

### Módulo de obras y subastas

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `GET` | `/api/obras` | Listar obras |
| `GET` | `/api/obras/{id}` | Obtener obra |
| `POST` | `/api/obras` | Crear obra (`X-Usuario-Id` de un usuario verificado) |
| `PUT` | `/api/obras/{id}` | Actualizar obra |
| `DELETE` | `/api/obras/{id}` | Eliminar obra sin subasta |
| `GET` | `/api/subastas` | Listar subastas (`?estado=PROGRAMADA`) |
| `GET` | `/api/subastas/{id}` | Obtener subasta |
| `POST` | `/api/subastas` | Crear subasta con Factory (`NORMAL` o `RESERVA`; `X-Usuario-Id` verificado) |
| `PUT` | `/api/subastas/{id}` | Actualizar subasta `PROGRAMADA` |
| `DELETE` | `/api/subastas/{id}` | Eliminar subasta `PROGRAMADA` |
| `PUT` | `/api/subastas/{id}/activar` | Activar subasta (State) |
| `PUT` | `/api/subastas/{id}/cerrar` | Cerrar subasta (State) |
| `PUT` | `/api/subastas/{id}/adjudicar` | Adjudicar y registrar ganador/monto final |
| `GET` | `/api/subastas/{id}/pujas` | Historial de pujas |
| `POST` | `/api/subastas/{id}/pujas` | Registrar puja (Proxy + Strategy + Observer; usuario verificado y no propietario) |
| `GET` | `/api/usuarios` | Listar usuarios |
| `POST` | `/api/usuarios` | Registrar usuario (`X-Usuario-Id` de un usuario verificado) |
| `PUT` | `/api/usuarios/{id}/verificar` | Verificar usuario para habilitar pujas |
| `GET` | `/api/usuarios/{id}/notificaciones` | Notificaciones del usuario |

Las subastas también avanzan solas según `fechaInicio` y `fechaFin` (tarea programada cada 30 s y sincronización al consultar), por lo que `PROGRAMADA` pasa a `ACTIVA` y luego a `CERRADA` sin intervención manual. La adjudicación sigue siendo una acción explícita.