const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const fs = require('fs');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

const PORT = process.env.PORT || 3000;

// Serve static files
app.use(express.static(__dirname));

// Test endpoint
app.head('/test', (req, res) => res.sendStatus(200));

// Data storage (in-memory, persisted to file)
let data = {
  accounts: {},
  borrowedBooks: [],
  announcements: [],
  events: []
};

// Load data from file
const dataFile = path.join(__dirname, 'data.json');
if (fs.existsSync(dataFile)) {
  try {
    data = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
  } catch (err) {
    console.error('Error loading data:', err);
  }
}

// Save data to file
function saveData() {
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
}

// Socket.io connection
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  // Send initial data to client
  socket.emit('init', data);

  // Handle login
  socket.on('login', (username) => {
    socket.username = username;
    io.emit('userLoggedIn', username);
  });

  // Handle logout
  socket.on('logout', (username) => {
    io.emit('userLoggedOut', username);
  });

  // Handle data updates
  socket.on('updateData', (update) => {
    if (update.type === 'accounts') {
      data.accounts = { ...data.accounts, ...update.data };
    } else if (update.type === 'borrowedBooks') {
      data.borrowedBooks = update.data;
    } else if (update.type === 'announcements') {
      data.announcements = update.data;
    } else if (update.type === 'events') {
      data.events = update.data;
    }
    saveData();
    console.log('Broadcasting update:', update.type);
    // Broadcast update to ALL clients (including the sender)
    io.emit('dataUpdate', update);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});