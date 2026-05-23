import { getConfig } from '../config';
import WebSocket from 'ws';

export interface LogEntry {
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'debug' | 'system';
  message: string;
}

const logHistory: LogEntry[] = [];
const MAX_LOGS = 500;
let wsServer: WebSocket.Server | null = null;

export function setWebSocketServer(server: WebSocket.Server) {
  wsServer = server;
  // Send existing history to new connections
  wsServer.on('connection', (socket) => {
    socket.send(JSON.stringify({ type: 'history', data: logHistory }));
  });
}

export function log(level: 'info' | 'warn' | 'error' | 'debug' | 'system', message: string, ...args: any[]) {
  const formattedMsg = args.length > 0 
    ? `${message} ${args.map(a => typeof a === 'object' ? JSON.stringify(a) : a).join(' ')}`
    : message;

  const entry: LogEntry = {
    timestamp: new Date().toISOString(),
    level,
    message: formattedMsg,
  };

  logHistory.push(entry);
  if (logHistory.length > MAX_LOGS) {
    logHistory.shift();
  }

  // Broadcast to websocket clients
  if (wsServer) {
    const payload = JSON.stringify({ type: 'log', data: entry });
    wsServer.clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(payload);
      }
    });
  }

  // Write to console safely
  const config = getConfig();
  const output = `[${entry.timestamp}] [${level.toUpperCase()}] ${formattedMsg}`;
  
  if (config.transportMode === 'stdio') {
    // In stdio mode, print to stderr to avoid corrupting stdout
    process.stderr.write(output + '\n');
  } else {
    // In SSE mode, printing to stdout is safe
    if (level === 'error') {
      console.error(output);
    } else if (level === 'warn') {
      console.warn(output);
    } else {
      console.log(output);
    }
  }
}

export const logger = {
  info: (msg: string, ...args: any[]) => log('info', msg, ...args),
  warn: (msg: string, ...args: any[]) => log('warn', msg, ...args),
  error: (msg: string, ...args: any[]) => log('error', msg, ...args),
  debug: (msg: string, ...args: any[]) => log('debug', msg, ...args),
  system: (msg: string, ...args: any[]) => log('system', msg, ...args),
};

export function getLogHistory(): LogEntry[] {
  return logHistory;
}

export function clearLogHistory() {
  logHistory.length = 0;
  if (wsServer) {
    wsServer.clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify({ type: 'clear' }));
      }
    });
  }
}
