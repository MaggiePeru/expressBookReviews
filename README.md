# API REST de librería — Express Book Reviews

[![CI](https://github.com/MaggiePeru/expressbookreviews/actions/workflows/ci.yml/badge.svg)](https://github.com/MaggiePeru/expressbookreviews/actions)
![Node](https://img.shields.io/badge/Node.js-20%2B-green)

API REST con **Node.js y Express** para una librería en línea: catálogo público de libros, registro de usuarios, inicio de sesión con **JWT + sesiones** y reseñas que solo pueden crear quienes han iniciado sesión. Proyecto final del curso *Developing Back-End Apps with Node.js and Express* (IBM, Coursera).

> **English summary:** Express REST API for a bookshop: public catalogue (by ISBN, author, title), user registration, JWT/session login and authenticated book reviews (add, update, delete own review). Passwords are hashed with scrypt, secrets come from environment variables, and 13 Jest/Supertest tests run in CI.

## Endpoints

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| GET | `/` | público | Lista de todos los libros |
| GET | `/isbn/:isbn` | público | Libro por ISBN |
| GET | `/author/:autor` | público | Libros de un autor |
| GET | `/title/:titulo` | público | Libros por título |
| GET | `/review/:isbn` | público | Reseñas de un libro |
| POST | `/register` | público | Registrar usuario (`username`, `password`) |
| POST | `/customer/login` | público | Iniciar sesión |
| PUT | `/customer/auth/review/:isbn?review=texto` | sesión | Agregar o actualizar mi reseña |
| DELETE | `/customer/auth/review/:isbn` | sesión | Eliminar mi reseña |

### Ejemplo

```bash
cd final_project && npm install && npm start

curl -X POST localhost:5000/register -H 'Content-Type: application/json' \
  -d '{"username":"ana","password":"Clave#123"}'

curl -c cookies.txt -X POST localhost:5000/customer/login -H 'Content-Type: application/json' \
  -d '{"username":"ana","password":"Clave#123"}'

curl -b cookies.txt -X PUT "localhost:5000/customer/auth/review/1?review=Excelente"
```

## Qué demuestra

- Rutas REST con Express y códigos HTTP correctos (400, 401, 404, 409).
- Autenticación con JWT guardado en sesión y middleware de protección de rutas.
- Contraseñas con hash (`scrypt` + sal) y comparación en tiempo constante.
- Secretos por variables de entorno (`JWT_SECRET`, `SESSION_SECRET`; obligatorias si `NODE_ENV=production`).
- Pruebas de integración con Jest y Supertest + CI en GitHub Actions.

## Pruebas

```bash
cd final_project
npm test
```

## Limitaciones

Los usuarios y reseñas viven **en memoria** (se pierden al reiniciar); el catálogo está en `router/booksdb.js`. El siguiente paso natural sería usar una base de datos.

## Autora

Madeleine — [@MaggiePeru](https://github.com/MaggiePeru)
