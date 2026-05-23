import { BaseTool } from './base-tool';
import { cpuTool } from './cpu';
import { memoryTool } from './memory';
import { diskTool } from './disk';
import { networkInfoTool, networkLatencyTool } from './network';
import { processSummaryTool, topProcessesTool, searchProcessTool } from './processes';
import { llmTool } from './llm';
import { getConfig } from '../config';

export function getAllTools(): BaseTool[] {
  const tools: BaseTool[] = [];
  const sharedInfo = getConfig().sharedInfo;

  if (sharedInfo.cpu) {
    tools.push(cpuTool);
  }
  if (sharedInfo.memory) {
    tools.push(memoryTool);
  }
  if (sharedInfo.disk) {
    tools.push(diskTool);
  }
  if (sharedInfo.network) {
    tools.push(networkInfoTool);
    tools.push(networkLatencyTool);
  }
  if (sharedInfo.processes) {
    tools.push(processSummaryTool);
    tools.push(topProcessesTool);
    tools.push(searchProcessTool);
  }
  if (sharedInfo.llm) {
    tools.push(llmTool);
  }

  return tools;
}

export async function executeTool(name: string, args: any): Promise<{ content: { type: string; text: string }[]; isError?: boolean }> {
  const tools = getAllTools();
  const tool = tools.find(t => t.name === name);
  
  if (!tool) {
    throw new Error(`La herramienta "${name}" no está disponible o ha sido desactivada por el administrador.`);
  }

  return tool.run(args);
}
