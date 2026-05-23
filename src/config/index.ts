import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { Config, LLMConfig, SharedInfoConfig } from './types';

// Cargar variables de entorno de .env
dotenv.config();

const CONFIG_FILE = path.join(process.cwd(), 'config.json');

const DEFAULT_CONFIG: Config = {
  transportMode: 'sse',
  port: parseInt(process.env.PORT || '3000', 10),
  llm: {
    provider: 'groq',
    apiKey: process.env.GROQ_API_KEY || '',
    model: 'llama-3.3-70b-versatile',
    apiUrl: '',
  },
  sharedInfo: {
    cpu: true,
    memory: true,
    disk: true,
    network: true,
    processes: true,
    llm: true,
  },
};

let currentConfig: Config = { ...DEFAULT_CONFIG };

export function loadConfig(): Config {
  try {
    if (fs.existsSync(CONFIG_FILE)) {
      const fileData = fs.readFileSync(CONFIG_FILE, 'utf8');
      const loaded = JSON.parse(fileData);

      // Migración y compatibilidad con versiones anteriores
      const llmConfig: LLMConfig = {
        provider: loaded.llm?.provider || 'groq',
        apiKey: loaded.llm?.apiKey !== undefined 
          ? loaded.llm.apiKey 
          : (loaded.groqApiKey !== undefined ? loaded.groqApiKey : DEFAULT_CONFIG.llm.apiKey),
        model: loaded.llm?.model || loaded.groqModel || DEFAULT_CONFIG.llm.model,
        apiUrl: loaded.llm?.apiUrl || '',
      };

      const sharedInfo: SharedInfoConfig = {
        cpu: loaded.sharedInfo?.cpu !== undefined ? loaded.sharedInfo.cpu : true,
        memory: loaded.sharedInfo?.memory !== undefined ? loaded.sharedInfo.memory : true,
        disk: loaded.sharedInfo?.disk !== undefined ? loaded.sharedInfo.disk : true,
        network: loaded.sharedInfo?.network !== undefined ? loaded.sharedInfo.network : true,
        processes: loaded.sharedInfo?.processes !== undefined ? loaded.sharedInfo.processes : true,
        llm: loaded.sharedInfo?.llm !== undefined ? loaded.sharedInfo.llm : true,
      };

      currentConfig = {
        transportMode: loaded.transportMode === 'stdio' || loaded.transportMode === 'sse' 
          ? loaded.transportMode 
          : DEFAULT_CONFIG.transportMode,
        port: typeof loaded.port === 'number' ? loaded.port : DEFAULT_CONFIG.port,
        llm: llmConfig,
        sharedInfo: sharedInfo,
      };

      // Guardar la configuración migrada para mantener el archivo config.json al día
      saveConfig(currentConfig);
    } else {
      currentConfig = { ...DEFAULT_CONFIG };
      saveConfig(currentConfig);
    }
  } catch (error) {
    console.error('Error al cargar la configuración, usando valores por defecto:', error);
    currentConfig = { ...DEFAULT_CONFIG };
  }
  return currentConfig;
}

export function getConfig(): Config {
  return currentConfig;
}

export function saveConfig(newConfig: Partial<Config>): Config {
  // Aseguramos que la mezcla de objetos anidados se haga correctamente
  currentConfig = {
    ...currentConfig,
    ...newConfig,
    llm: {
      ...currentConfig.llm,
      ...(newConfig.llm || {}),
    },
    sharedInfo: {
      ...currentConfig.sharedInfo,
      ...(newConfig.sharedInfo || {}),
    },
  };

  try {
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(currentConfig, null, 2), 'utf8');
  } catch (error) {
    console.error('Error al escribir el archivo de configuración:', error);
  }
  return currentConfig;
}

export * from './types';
