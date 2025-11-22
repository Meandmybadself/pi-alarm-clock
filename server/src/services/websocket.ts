import { WebSocketServer, WebSocket } from 'ws';
import { Server } from 'http';
import { AlarmEvent } from '../types';

let wss: WebSocketServer | null = null;
const clients = new Set<WebSocket>();

export const initWebSocket = (server: Server): void => {
  wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws: WebSocket) => {
    console.log('WebSocket client connected');
    clients.add(ws);

    ws.on('close', () => {
      console.log('WebSocket client disconnected');
      clients.delete(ws);
    });

    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
      clients.delete(ws);
    });
  });

  console.log('WebSocket server initialized');
};

export const broadcastEvent = (event: AlarmEvent): void => {
  const message = JSON.stringify(event);
  
  clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
};

