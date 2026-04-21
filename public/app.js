const ws = new WebSocket(`ws://${location.host}`);
let username = '';
let room = '';
let typingTimeout = null;

ws.onopen = () => console.log('Connected to PulseChat');

ws.onmessage = (event) => {
  const msg = JSON.parse(event.data);
  
  switch (msg.type) {
    case 'joined':
      document.getElementById('roomName').textContent = msg.room;
      updateUserCount(msg.users.length);
      break;
      
    case 'message':
      addMessage(msg.username, msg.text, msg.timestamp, msg.username === username);
      break;
      
    case 'system':
      addSystemMessage(msg.text);
      break;
      
    case 'typing':
      updateTyping(msg.username, msg.isTyping);
      break;
  }
};

function join() {
  username = document.getElementById('username').value.trim();
  room = document.getElementById('room').value.trim() || 'general';
  
  if (!username) {
    alert('Please enter a username');
    return;
  }
  
  ws.send(JSON.stringify({ type: 'join', username, room }));
  document.getElementById('login').classList.add('hidden');
  document.getElementById('chat').classList.remove('hidden');
}

function send() {
  const input = document.getElementById('message');
  const text = input.value.trim();
  
  if (text) {
    ws.send(JSON.stringify({ type: 'message', text }));
    input.value = '';
    ws.send(JSON.stringify({ type: 'typing', isTyping: false }));
  }
}

document.getElementById('message').addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    send();
  } else {
    ws.send(JSON.stringify({ type: 'typing', isTyping: true }));
    clearTimeout(typingTimeout);
    typingTimeout = setTimeout(() => {
      ws.send(JSON.stringify({ type: 'typing', isTyping: false }));
    }, 1000);
  }
});

function addMessage(user, text, timestamp, isOwn) {
  const messages = document.getElementById('messages');
  const div = document.createElement('div');
  div.className = `message ${isOwn ? 'own' : 'other'}`;
  
  const time = new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  div.innerHTML = `
    <div class="message-header">${user} · ${time}</div>
    <div>${escapeHtml(text)}</div>
  `;
  
  messages.appendChild(div);
  messages.scrollTop = messages.scrollHeight;
}

function addSystemMessage(text) {
  const messages = document.getElementById('messages');
  const div = document.createElement('div');
  div.className = 'message system';
  div.textContent = text;
  messages.appendChild(div);
  messages.scrollTop = messages.scrollHeight;
}

function updateTyping(user, isTyping) {
  const typingDiv = document.getElementById('typing');
  if (isTyping) {
    typingDiv.textContent = `${user} is typing...`;
  } else {
    typingDiv.textContent = '';
  }
}

function updateUserCount(count) {
  document.getElementById('userCount').textContent = count;
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
