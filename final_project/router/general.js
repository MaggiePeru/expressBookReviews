const express = require('express');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
let crearUsuario = require("./auth_users.js").crearUsuario;
const public_users = express.Router();

public_users.post("/register", (req,res) => {
  const { username, password } = req.body || {};

  if (!username || !password) {
    return res.status(400).json({ message: "Se requiere nombre de usuario y contraseña" });
  }

  const userExists = users.some(user => user.username === username);

  if (userExists) {
    return res.status(409).json({ message: "El nombre de usuario ya existe" });
  }

  users.push(crearUsuario(username, password));
  return res.status(201).json({ message: "Usuario registrado. Ya puedes iniciar sesión" });
});

// Obtener la lista de todos los libros
public_users.get('/', async function (req, res) {
  return res.status(200).send(JSON.stringify(books, null, 4));
});

// Obtener detalles del libro basado en ISBN usando Promesas
public_users.get('/isbn/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  
  const findBook = new Promise((resolve, reject) => {
    const book = books[isbn];
    if (book) {
      resolve(book);
    } else {
      reject("Libro no encontrado");
    }
  });

  findBook
    .then((book) => res.status(200).send(JSON.stringify(book, null, 4)))
    .catch((err) => res.status(404).json({ message: err }));
});
  
// Obtener detalles del libro basado en Autor usando Async-Await
public_users.get('/author/:author', async function (req, res) {
  const author = req.params.author.toLowerCase();
  
  try {
    const getBooksByAuthor = () => new Promise((resolve, reject) => {
      const keys = Object.keys(books);
      let filteredBooks = [];
      
      keys.forEach(key => {
        if (books[key].author.toLowerCase() === author) {
          filteredBooks.push({ isbn: key, ...books[key] });
        }
      });

      if (filteredBooks.length > 0) {
        resolve(filteredBooks);
      } else {
        reject("No se encontraron libros de este autor");
      }
    });

    const results = await getBooksByAuthor();
    return res.status(200).send(JSON.stringify(results, null, 4));
  } catch (error) {
    return res.status(404).json({ message: error });
  }
});

// Obtener detalles del libro basado en Título usando Promesas
public_users.get('/title/:title', function (req, res) {
  const title = req.params.title.toLowerCase();

  const getBooksByTitle = new Promise((resolve, reject) => {
    const keys = Object.keys(books);
    let filteredBooks = [];

    keys.forEach(key => {
      if (books[key].title.toLowerCase() === title) {
        filteredBooks.push({ isbn: key, ...books[key] });
      }
    });

    if (filteredBooks.length > 0) {
      resolve(filteredBooks);
    } else {
      reject("No se encontraron libros con este título");
    }
  });

  getBooksByTitle
    .then((results) => res.status(200).send(JSON.stringify(results, null, 4)))
    .catch((err) => res.status(404).json({ message: err }));
});

// Get book review
public_users.get('/review/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  const book = books[isbn];
  if (book) {
    return res.status(200).send(JSON.stringify(book.reviews, null, 4));
  }
  return res.status(404).json({ message: "No se encontraron reseñas para este libro" });
});

module.exports.general = public_users;
