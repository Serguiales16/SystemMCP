import express from 'express';
import cors from 'cors';
import path from 'path';
import { getConfig, saveConfig } from '../config';
import { logger, clearLogHistory } from '../core/logger';
import { executeTool } from '../tools';
import { SSEServerTransport } from '@modelcontextprotocol/sdk/server/sse.js';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';

let sseTransport: SSEServerTransport | null = null;

export function createExpressApp(mcpServer: Server): express.Express {
  const app = express();
  app.use(cors());
  app.use(express.json());

  // Servir archivos estáticos de la GUI
  const publicPath = path.join(process.cwd(), 'public');
  app.use(express.static(publicPath));

  // REST APIs para la GUI
  app.get('/api/config', (req, res) => {
    res.json(getConfig());
  });

  app.post('/api/config', (req, res) => {
    const oldConfig = getConfig();
    const newConfig = saveConfig(req.body);
    
    logger.info('Configuración actualizada desde GUI:', {
      llm: {
        provider: newConfig.llm.provider,
        model: newConfig.llm.model,
        apiKeySet: !!newConfig.llm.apiKey,
      },
      sharedInfo: newConfig.sharedInfo,
      transportMode: newConfig.transportMode,
      port: newConfig.port,
    });
    
    const restartRequired = 
      oldConfig.transportMode !== newConfig.transportMode || 
      oldConfig.port !== newConfig.port;

    res.json({ success: true, config: newConfig, restartRequired });
  });

  app.post('/api/test-tool', async (req, res) => {
    const { name, args } = req.body;
    try {
      logger.info(`Probador de Herramientas invocó: "${name}"`);
      const result = await executeTool(name, args);
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ isError: true, content: [{ type: 'text', text: error.message }] });
    }
  });

  app.post('/api/clear-logs', (req, res) => {
    clearLogHistory();
    res.json({ success: true });
  });

  // Endpoints del transporte SSE para clientes MCP externos
  app.get('/sse', (req, res) => {
    const currentMode = getConfig().transportMode;
    if (currentMode !== 'sse') {
      logger.warn('Petición SSE recibida, pero el modo activo es:', currentMode);
      res.status(400).send('El servidor está configurado en modo STDIO. Cambia a SSE en la UI y reinicia.');
      return;
    }
    
    logger.info('Cliente MCP SSE conectándose...');
    sseTransport = new SSEServerTransport('/messages', res);
    mcpServer.connect(sseTransport).then(() => {
      logger.info('Cliente MCP SSE conectado correctamente.');
    }).catch(err => {
      logger.error('Error al conectar transporte SSE:', err);
    });
  });

  app.post('/messages', async (req, res) => {
    if (sseTransport) {
      await sseTransport.handlePostMessage(req, res, req.body);
    } else {
      res.status(400).send('Transporte SSE no inicializado. Conéctate primero a /sse.');
    }
  });

  return app;
}
