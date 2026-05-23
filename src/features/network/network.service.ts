import si from 'systeminformation';

export interface NetworkInterfaceInfo {
  iface: string;
  ip4: string;
  ip6: string;
  mac: string;
  internal: boolean;
  operstate: string;
  type: string;
}

export interface NetworkDiagnostics {
  interfaces: NetworkInterfaceInfo[];
  latencyGoogle: number | null;
}

export async function getNetworkInfo(): Promise<NetworkInterfaceInfo[]> {
  const interfaces = await si.networkInterfaces();
  
  // Filter out empty/invalid items and format
  const result: NetworkInterfaceInfo[] = [];
  if (Array.isArray(interfaces)) {
    interfaces.forEach(iface => {
      result.push({
        iface: iface.iface,
        ip4: iface.ip4,
        ip6: iface.ip6,
        mac: iface.mac,
        internal: iface.internal,
        operstate: iface.operstate,
        type: iface.type,
      });
    });
  }
  return result;
}

export async function getLatency(host: string = '8.8.8.8'): Promise<number> {
  try {
    const ms = await si.inetLatency(host);
    return ms;
  } catch (error) {
    throw new Error(`No se pudo conectar con el host ${host}: ${(error as Error).message}`);
  }
}
