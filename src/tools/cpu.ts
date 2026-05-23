import { BaseTool } from './base-tool';
import { getCpuInfo } from '../features/cpu';

export const cpuTool: BaseTool = {
  name: 'get_cpu_info',
  description: 'Obtiene información en tiempo real sobre la CPU, incluyendo hardware, velocidad actual de los núcleos y temperatura.',
  inputSchema: {
    type: 'object',
    properties: {},
  },
  async run() {
    try {
      const info = await getCpuInfo();
      return {
        content: [{ type: 'text', text: JSON.stringify(info, null, 2) }],
      };
    } catch (error: any) {
      return {
        isError: true,
        content: [{ type: 'text', text: `Error al obtener información de la CPU: ${error.message}` }],
      };
    }
  },
};
