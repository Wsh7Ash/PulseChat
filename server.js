const WebSocket = require('ws');
const http = require('http');
const fs = require('fs');
const path = require('path');

const server = http.createServer((req, res) => {
  const filePath = req.url === '/' ? '/index.html' : req.url;
  const fullPath = path.join(__dirname, 'public', filePath);
  
  try {
    const content = fs.readFileSync(fullPath);
    const ext = path.extname(fullPath);
    const contentType = {
      '.html': 'text/html',
      '.js': 'application/javascript',
      '.css': 'text/css'
    }[ext] || 'text/plain';
    
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(content);
  } catch (err) {
    res.writeHead(404);
    res.end('Not found');
  }
});

const wss = new WebSocket.Server({ server });

const rooms = new Map();
const clients = new Map();

wss.on('connection', (ws) => {
  const clientId = Math.random().toString(36).substr(2, 9);
  let currentRoom = null;
  let username = null;

  ws.on('message', (data) => {
    try {
      const msg = JSON.parse(data);
      
      switch (msg.type) {
        case 'join':
          username = msg.username;
          currentRoom = msg.room;
          
          if (!rooms.has(currentRoom)) {
            rooms.set(currentRoom, new Set());
          }
          rooms.get(currentRoom).add(ws);
          clients.set(ws, { username, room: currentRoom });
          
          broadcast(currentRoom, {
            type: 'system',
            text: `${username} joined the room`
          }, ws);
          
          ws.send(JSON.stringify({
            type: 'joined',
            room: currentRoom,
            users: Array.from(rooms.get(currentRoom)).map(c => clients.get(c)?.username).filter(Boolean)
          }));
          break;
          
        case 'message':
          if (currentRoom) {
            broadcast(currentRoom, {
              type: 'message',
              username,
              text: msg.text,
              timestamp: Date.now()
            });
          }
          break;
          
        case 'typing':
          if (currentRoom) {
            broadcast(currentRoom, {
              type: 'typing',
              username,
              isTyping: msg.isTyping
            }, ws);
          }
          break;
      }
    } catch (err) {
      console.error('Error:', err);
    }
  });

  ws.on('close', () => {
    if (currentRoom && rooms.has(currentRoom)) {
      rooms.get(currentRoom).delete(ws);
      broadcast(currentRoom, {
        type: 'system',
        text: `${username} left the room`
      });
      if (rooms.get(currentRoom).size === 0) {
        rooms.delete(currentRoom);
      }
    }
    clients.delete(ws);
  });
});

function broadcast(room, message, exclude = null) {
  if (!rooms.has(room)) return;
  const data = JSON.stringify(message);
  rooms.get(room).forEach(client => {
    if (client !== exclude && client.readyState === WebSocket.OPEN) {
      client.send(data);
    }
  });
}

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`PulseChat running on http://localhost:${PORT}`);
});
