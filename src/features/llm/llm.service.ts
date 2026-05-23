import { getConfig } from '../../config';
import { logger } from '../../core/logger';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface LLMRequestOptions {
  prompt: string;
  model?: string;
  systemPrompt?: string;
}

export async function askLLM(options: LLMRequestOptions): Promise<string> {
  const config = getConfig().llm;
  const apiKey = config.apiKey;

  if (!apiKey) {
    logger.error('Error: La API Key de LLM no está configurada.');
    throw new Error('La API Key del LLM no está configurada. Por favor, añádela en el panel de configuración.');
  }

  const model = options.model || config.model;
  
  if (config.provider === 'groq') {
    return queryGroq(apiKey, model, options.prompt, options.systemPrompt);
  } else {
    throw new Error(`Proveedor de LLM no soportado: ${config.provider}`);
  }
}

async function queryGroq(apiKey: string, model: string, prompt: string, systemPrompt?: string): Promise<string> {
  try {
    // Cargar dinámicamente Groq SDK
    const Groq = require('groq-sdk');
    const GroqClient = Groq.default || Groq;
    const groq = new GroqClient({ apiKey });

    const messages: ChatMessage[] = [];
    if (systemPrompt) {
      messages.push({ role: 'system', content: systemPrompt });
    }
    messages.push({ role: 'user', content: prompt });

    logger.info(`Llamando a Groq (${model})...`);
    const response = await groq.chat.completions.create({
      messages,
      model,
    });

    const reply = response.choices[0]?.message?.content || 'Sin respuesta de Groq.';
    logger.info('Llamada a Groq completada con éxito.');
    return reply;
  } catch (error: any) {
    logger.error('Error en la API de Groq:', error);
    throw new Error(`Error en la API de Groq: ${error.message || error}`);
  }
}
