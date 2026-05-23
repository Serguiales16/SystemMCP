import { BaseTool } from './base-tool';
import { getProcessSummary, getTopProcesses, searchProcesses } from '../features/processes';

export const processSummaryTool: BaseTool = {
  name: 'get_process_summary',
  description: 'Obtiene un resumen de la cantidad total de procesos, procesos activos, durmiendo o bloqueados en el sistema.',
  inputSchema: {
    type: 'object',
    properties: {},
  },
  async run() {
    try {
      const summary = await getProcessSummary();
      return {
        content: [{ type: 'text', text: JSON.stringify(summary, null, 2) }],
      };
    } catch (error: any) {
      return {
        isError: true,
        content: [{ type: 'text', text: `Error al obtener resumen de procesos: ${error.message}` }],
      };
    }
  },
};

export const topProcessesTool: BaseTool = {
  name: 'get_top_processes',
  description: 'Obtiene una lista ordenada de los procesos que más recursos consumen (CPU o Memoria RAM) actualmente.',
  inputSchema: {
    type: 'object',
    properties: {
      limit: {
        type: 'number',
        description: 'Número de procesos a listar (máximo). Por defecto es 10.',
      },
      sortBy: {
        type: 'string',
        enum: ['cpu', 'mem'],
        description: 'Recurso por el cual ordenar. "cpu" para consumo de procesador, "mem" para memoria RAM.',
      },
    },
  },
  async run(args: any) {
    try {
      const limit = typeof args?.limit === 'number' ? args.limit : 10;
      const sortBy = args?.sortBy === 'mem' ? 'mem' : 'cpu';
      
      const list = await getTopProcesses(limit, sortBy);
      return {
        content: [{ type: 'text', text: JSON.stringify(list, null, 2) }],
      };
    } catch (error: any) {
      return {
        isError: true,
        content: [{ type: 'text', text: `Error al obtener top de procesos: ${error.message}` }],
      };
    }
  },
};

export const searchProcessTool: BaseTool = {
  name: 'search_process',
  description: 'Busca procesos activos en ejecución que coincidan con un patrón de nombre o texto.',
  inputSchema: {
    type: 'object',
    properties: {
      name: {
        type: 'string',
        description: 'Nombre del proceso o patrón a buscar (sensible a mayúsculas y minúsculas).',
      },
    },
    required: ['name'],
  },
  async run(args: any) {
    try {
      if (!args?.name) {
        return {
          isError: true,
          content: [{ type: 'text', text: 'Error: El parámetro "name" es obligatorio para la búsqueda.' }],
        };
      }
      
      const results = await searchProcesses(String(args.name));
      return {
        content: [{ type: 'text', text: JSON.stringify(results, null, 2) }],
      };
    } catch (error: any) {
      return {
        isError: true,
        content: [{ type: 'text', text: `Error al buscar procesos: ${error.message}` }],
      };
    }
  },
};
