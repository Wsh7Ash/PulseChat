# PulseChat

Real-time chat application with WebSocket rooms, typing indicators, and user presence.

## Features

- **Multi-room support** - Join different chat rooms
- **Typing indicators** - See when others are typing
- **User presence** - See who's online in your room
- **Real-time messaging** - Instant message delivery
- **Responsive design** - Works on desktop and mobile

## Quick Start

```bash
# Install dependencies
npm install

# Start the server
npm start

# Or run with auto-reload for development
npm run dev
```

Then open `http://localhost:3001` in your browser.

## How to Use

1. Enter your username and room name
2. Click "Join Chat"
3. Start messaging in real-time!

## Architecture

- **Server**: Node.js + WebSocket (`ws` library)
- **Client**: Vanilla JavaScript
- **Protocol**: WebSocket messages with JSON payload

## WebSocket Messages

| Type | Description |
|------|-------------|
| `join` | Join a chat room |
| `message` | Send a chat message |
| `typing` | Typing indicator |
| `system` | Server system messages |

## License

MIT
