import http from 'http';
import WebSocket from 'ws';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { loadConfig } from './config';
import { logger, setWebSocketServer } from './core/logger';
import { createMcpServer } from './server/mcp-server';
import { createExpressApp } from './server/express-server';

// 1. Cargar Configuración Inicial
const config = loadConfig();

// 2. Crear Servidor MCP
const mcpServer = createMcpServer();

// 3. Crear Servidor Express
const app = createExpressApp(mcpServer);

// 4. Crear Servidor HTTP Combinado
const server = http.createServer(app);

// 5. Configurar Servidor WebSocket para Retransmisión de Logs
const wss = new WebSocket.Server({ noServer: true });

server.on('upgrade', (request, socket, head) => {
  try {
    const pathname = new URL(request.url || '', `http://${request.headers.host}`).pathname;
    if (pathname === '/logs') {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    } else {
      socket.destroy();
    }
  } catch (error) {
    socket.destroy();
  }
});

// Registrar WebSocket en el logger
setWebSocketServer(wss);

// 6. Arrancar Servidor
const PORT = config.port;
server.listen(PORT, () => {
  logger.system(`Admin GUI y API REST iniciados en http://localhost:${PORT}`);
  
  // Si el modo configurado es STDIO, iniciamos transporte de consola local
  if (config.transportMode === 'stdio') {
    logger.system('Iniciando canal de comunicación MCP por STDIO (stdin/stdout)...');
    const stdioTransport = new StdioServerTransport();
    mcpServer.connect(stdioTransport).then(() => {
      logger.system('MCP Stdio Transport conectado.');
    }).catch(err => {
      logger.error('Error al conectar transporte STDIO:', err);
    });
  } else {
    logger.system(`MCP SSE Transport listo. Los clientes MCP deben conectarse a http://localhost:${PORT}/sse`);
  }
});
