const express = require('express');
const http = require('http');
const socketio = require('socket.io');
const database = require('./database');
const socketConfig = require('./socket');

const app = express();
const server = http.createServer(app);
const io = socketio(server);

// Configuración básica
app.use(express.static('public'));
app.use(express.json());

// Conectar a la base de datos
database.connect();

// Configurar Socket.io
socketConfig(io, database);

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});