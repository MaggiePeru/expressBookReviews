const express = require('express');
const jwt = require('jsonwebtoken');
const session = require('express-session');
const customer_routes = require('./router/auth_users.js').authenticated;
const genl_routes = require('./router/general.js').general;
const { JWT_SECRET, SESSION_SECRET } = require('./config.js');

const app = express();

app.use(express.json());

app.use("/customer", session({ secret: SESSION_SECRET, resave: false, saveUninitialized: false }));

// Solo usuarios con sesión y token válido pueden usar /customer/auth/*
app.use("/customer/auth/*", function auth(req, res, next) {
    if (!req.session.authorization) {
        return res.status(401).json({ message: "No se ha iniciado sesión" });
    }
    const token = req.session.authorization['accessToken'];
    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(401).json({ message: "Usuario no autenticado" });
        }
        req.user = user;
        next();
    });
});

app.use("/customer", customer_routes);
app.use("/", genl_routes);

module.exports = app;
