import { BaseTool } from './base-tool';
import { getMemoryInfo } from '../features/memory';

export const memoryTool: BaseTool = {
  name: 'get_memory_info',
  description: 'Obtiene información en tiempo real sobre el uso de la memoria RAM del sistema y el espacio de intercambio (Swap).',
  inputSchema: {
    type: 'object',
    properties: {},
  },
  async run() {
    try {
      const info = await getMemoryInfo();
      return {
        content: [{ type: 'text', text: JSON.stringify(info, null, 2) }],
      };
    } catch (error: any) {
      return {
        isError: true,
        content: [{ type: 'text', text: `Error al obtener información de memoria: ${error.message}` }],
      };
    }
  },
};
