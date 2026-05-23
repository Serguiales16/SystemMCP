import { BaseTool } from './base-tool';
import { getDiskInfo } from '../features/disk';

export const diskTool: BaseTool = {
  name: 'get_disk_info',
  description: 'Obtiene información de uso de las particiones del disco, tamaño disponible y puntos de montaje en el sistema de archivos.',
  inputSchema: {
    type: 'object',
    properties: {},
  },
  async run() {
    try {
      const info = await getDiskInfo();
      return {
        content: [{ type: 'text', text: JSON.stringify(info, null, 2) }],
      };
    } catch (error: any) {
      return {
        isError: true,
        content: [{ type: 'text', text: `Error al obtener información de discos: ${error.message}` }],
      };
    }
  },
};
