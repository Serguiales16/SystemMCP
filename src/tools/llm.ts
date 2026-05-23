import { BaseTool } from './base-tool';
import { askLLM } from '../features/llm';

export const llmTool: BaseTool = {
  name: 'ask_llm',
  description: 'Envía una consulta, pregunta o instrucción al modelo de lenguaje (LLM) configurado utilizando la API Key guardada.',
  inputSchema: {
    type: 'object',
    properties: {
      prompt: {
        type: 'string',
        description: 'La instrucción, pregunta o texto a enviar al modelo.',
      },
      model: {
        type: 'string',
        description: 'El modelo específico a usar. Si no se indica, usará el predeterminado de la configuración.',
      },
      systemPrompt: {
        type: 'string',
        description: 'Instrucciones del sistema para guiar el comportamiento o personalidad del modelo.',
      },
    },
    required: ['prompt'],
  },
  async run(args: any) {
    try {
      if (!args?.prompt) {
        return {
          isError: true,
          content: [{ type: 'text', text: 'Error: El parámetro "prompt" es obligatorio.' }],
        };
      }
      
      const reply = await askLLM({
        prompt: String(args.prompt),
        model: args.model ? String(args.model) : undefined,
        systemPrompt: args.systemPrompt ? String(args.systemPrompt) : undefined,
      });

      return {
        content: [{ type: 'text', text: reply }],
      };
    } catch (error: any) {
      return {
        isError: true,
        content: [{ type: 'text', text: error.message || String(error) }],
      };
    }
  },
};
