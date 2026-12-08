const express = require('express');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const { JWT_SECRET } = require('../config.js');
const regd_users = express.Router();

// Usuarios en memoria: { username, hash, salt }. Se pierden al reiniciar el servidor.
let users = [];

const hashPassword = (password, salt) =>
  crypto.scryptSync(password, salt, 64).toString('hex');

const crearUsuario = (username, password) => {
  const salt = crypto.randomBytes(16).toString('hex');
  return { username, salt, hash: hashPassword(password, salt) };
};

const isValid = (username) => users.some((user) => user.username === username);

const authenticatedUser = (username, password) => {
  const user = users.find((u) => u.username === username);
  if (!user) return false;
  const esperado = Buffer.from(user.hash, 'hex');
  const recibido = Buffer.from(hashPassword(password, user.salt), 'hex');
  return crypto.timingSafeEqual(esperado, recibido);
};

// Solo los usuarios registrados pueden iniciar sesión
regd_users.post("/login", (req, res) => {
  const { username, password } = req.body || {};

  if (!username || !password) {
    return res.status(400).json({ message: "Se requiere nombre de usuario y contraseña" });
  }

  if (!authenticatedUser(username, password)) {
    return res.status(401).json({ message: "Usuario o contraseña incorrectos" });
  }

  const accessToken = jwt.sign({ username }, JWT_SECRET, { expiresIn: 60 * 60 });
  req.session.authorization = { accessToken, username };
  return res.status(200).json({ message: "Inicio de sesión exitoso" });
});

// Agregar o actualizar una reseña (la reseña va en ?review=...)
regd_users.put("/auth/review/:isbn", (req, res) => {
  const isbn = req.params.isbn;
  const review = req.query.review;
  const username = req.session.authorization.username;

  if (!review) {
    return res.status(400).json({ message: "Debe proporcionar una reseña" });
  }
  if (!books[isbn]) {
    return res.status(404).json({ message: "Libro no encontrado" });
  }

  books[isbn].reviews[username] = review;
  return res.status(200).json({
    message: `La reseña del libro con ISBN ${isbn} fue agregada o actualizada.`,
  });
});

// Eliminar la reseña propia de un libro
regd_users.delete("/auth/review/:isbn", (req, res) => {
  const isbn = req.params.isbn;
  const username = req.session.authorization.username;

  if (!books[isbn]) {
    return res.status(404).json({ message: "Libro no encontrado" });
  }
  if (!books[isbn].reviews[username]) {
    return res.status(404).json({ message: "No hay una reseña tuya para este libro" });
  }

  delete books[isbn].reviews[username];
  return res.status(200).json({
    message: `La reseña del libro con ISBN ${isbn} del usuario ${username} fue eliminada.`,
  });
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
module.exports.crearUsuario = crearUsuario;
