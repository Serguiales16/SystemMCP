import si from 'systeminformation';

export interface CpuInfo {
  manufacturer: string;
  brand: string;
  speed: string;
  cores: number;
  physicalCores: number;
  currentSpeed: {
    avg: number;
    min: number;
    max: number;
  };
  temperature: {
    main: number;
    max: number;
  };
}

export async function getCpuInfo(): Promise<CpuInfo> {
  const [cpu, speed, temp] = await Promise.all([
    si.cpu(),
    si.cpuCurrentSpeed(),
    si.cpuTemperature(),
  ]);

  return {
    manufacturer: cpu.manufacturer,
    brand: cpu.brand,
    speed: cpu.speed + ' GHz',
    cores: cpu.cores,
    physicalCores: cpu.physicalCores,
    currentSpeed: {
      avg: speed.avg,
      min: speed.min,
      max: speed.max,
    },
    temperature: {
      main: temp.main || 0,
      max: temp.max || 0,
    },
  };
}
