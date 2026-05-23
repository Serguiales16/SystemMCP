import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { ListToolsRequestSchema, CallToolRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { getAllTools, executeTool } from '../tools';
import { logger } from '../core/logger';

export function createMcpServer(): Server {
  const mcpServer = new Server(
    {
      name: 'system-insights-mcp-server',
      version: '1.0.0',
    },
    {
      capabilities: {
        tools: {},
      },
    }
  );

  // Exponer dinámicamente las herramientas permitidas por la configuración
  mcpServer.setRequestHandler(ListToolsRequestSchema, async () => {
    logger.info('Petición ListToolsRequest recibida');
    const activeTools = getAllTools().map(t => ({
      name: t.name,
      description: t.description,
      inputSchema: t.inputSchema,
    }));
    return { tools: activeTools };
  });

  // Ejecutar dinámicamente las herramientas correspondientes
  mcpServer.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    logger.info(`Cliente MCP solicitó ejecutar: "${name}"`);
    try {
      const result = await executeTool(name, args);
      if (result.isError) {
        throw new Error(result.content[0].text);
      }
      return result;
    } catch (error: any) {
      logger.error(`Error al ejecutar "${name}":`, error);
      throw error;
    }
  });

  return mcpServer;
}
