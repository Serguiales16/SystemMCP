import { BaseTool } from './base-tool';
import { getNetworkInfo, getLatency } from '../features/network';

export const networkInfoTool: BaseTool = {
  name: 'get_network_info',
  description: 'Obtiene una lista de las interfaces de red configuradas, direcciones IP locales (IPv4/IPv6), estado operativo y direcciones MAC.',
  inputSchema: {
    type: 'object',
    properties: {},
  },
  async run() {
    try {
      const info = await getNetworkInfo();
      return {
        content: [{ type: 'text', text: JSON.stringify(info, null, 2) }],
      };
    } catch (error: any) {
      return {
        isError: true,
        content: [{ type: 'text', text: `Error al obtener información de red: ${error.message}` }],
      };
    }
  },
};

export const networkLatencyTool: BaseTool = {
  name: 'get_network_latency',
  description: 'Realiza un test de diagnóstico de red (ping) hacia un host determinado para medir la latencia.',
  inputSchema: {
    type: 'object',
    properties: {
      host: {
        type: 'string',
        description: 'La IP o dominio a pinguear para medir latencia. Por defecto es 8.8.8.8 (Google DNS).',
      },
    },
  },
  async run(args: any) {
    try {
      const host = args?.host || '8.8.8.8';
      const latency = await getLatency(host);
      return {
        content: [{ type: 'text', text: `Latencia hacia ${host}: ${latency} ms` }],
      };
    } catch (error: any) {
      return {
        isError: true,
        content: [{ type: 'text', text: `Error al realizar test de latencia: ${error.message}` }],
      };
    }
  },
};
