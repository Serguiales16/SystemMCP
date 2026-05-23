import si from 'systeminformation';

export interface ProcessSummary {
  all: number;
  running: number;
  blocked: number;
  sleeping: number;
}

export interface ProcessDetails {
  pid: number;
  name: string;
  cpu: number;
  mem: number;
  state: string;
  user: string;
}

export async function getProcessSummary(): Promise<ProcessSummary> {
  const proc = await si.processes();
  return {
    all: proc.all,
    running: proc.running,
    blocked: proc.blocked,
    sleeping: proc.sleeping,
  };
}

export async function getTopProcesses(limit: number = 10, sortBy: 'cpu' | 'mem' = 'cpu'): Promise<ProcessDetails[]> {
  const proc = await si.processes();
  const sorted = [...proc.list].sort((a, b) => {
    return sortBy === 'cpu' ? b.cpu - a.cpu : b.mem - a.mem;
  });

  return sorted.slice(0, limit).map(p => ({
    pid: p.pid,
    name: p.name,
    cpu: parseFloat(p.cpu.toFixed(2)),
    mem: parseFloat(p.mem.toFixed(2)),
    state: p.state,
    user: p.user,
  }));
}

export async function searchProcesses(namePattern: string): Promise<ProcessDetails[]> {
  const proc = await si.processes();
  const pattern = namePattern.toLowerCase();
  
  const matches = proc.list.filter(p => p.name.toLowerCase().includes(pattern));
  
  return matches.slice(0, 20).map(p => ({
    pid: p.pid,
    name: p.name,
    cpu: parseFloat(p.cpu.toFixed(2)),
    mem: parseFloat(p.mem.toFixed(2)),
    state: p.state,
    user: p.user,
  }));
}
