import si from 'systeminformation';

export interface MemoryInfo {
  total: number;
  free: number;
  used: number;
  active: number;
  available: number;
  percentUsed: number;
  swap: {
    total: number;
    used: number;
    free: number;
    percentUsed: number;
  };
}

export async function getMemoryInfo(): Promise<MemoryInfo> {
  const mem = await si.mem();

  const total = mem.total;
  const used = mem.used;
  const free = mem.free;
  const active = mem.active;
  const available = mem.available;
  const percentUsed = total > 0 ? parseFloat(((used / total) * 100).toFixed(2)) : 0;

  const swapTotal = mem.swaptotal;
  const swapUsed = mem.swapused;
  const swapFree = mem.swapfree;
  const swapPercentUsed = swapTotal > 0 ? parseFloat(((swapUsed / swapTotal) * 100).toFixed(2)) : 0;

  return {
    total: Math.round(total / 1024 / 1024), // Convert to MB
    free: Math.round(free / 1024 / 1024),
    used: Math.round(used / 1024 / 1024),
    active: Math.round(active / 1024 / 1024),
    available: Math.round(available / 1024 / 1024),
    percentUsed,
    swap: {
      total: Math.round(swapTotal / 1024 / 1024),
      used: Math.round(swapUsed / 1024 / 1024),
      free: Math.round(swapFree / 1024 / 1024),
      percentUsed: swapPercentUsed,
    },
  };
}
