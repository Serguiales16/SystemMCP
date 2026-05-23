export interface LLMConfig {
  provider: 'groq'; // Extensible a 'openai', 'ollama', etc.
  apiKey: string;
  model: string;
  apiUrl?: string;
}

export interface SharedInfoConfig {
  cpu: boolean;
  memory: boolean;
  disk: boolean;
  network: boolean;
  processes: boolean;
  llm: boolean;
}

export interface Config {
  transportMode: 'stdio' | 'sse';
  port: number;
  llm: LLMConfig;
  sharedInfo: SharedInfoConfig;
}
