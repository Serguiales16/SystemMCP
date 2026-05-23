import si from 'systeminformation';

export interface DiskInfo {
  fs: string;
  type: string;
  sizeGB: number;
  usedGB: number;
  availableGB: number;
  percentUsed: number;
  mount: string;
}

export async function getDiskInfo(): Promise<DiskInfo[]> {
  const fsSizes = await si.fsSize();

  return fsSizes.map(drive => {
    const sizeGB = parseFloat((drive.size / 1024 / 1024 / 1024).toFixed(2));
    const usedGB = parseFloat((drive.used / 1024 / 1024 / 1024).toFixed(2));
    const availableGB = parseFloat((drive.available / 1024 / 1024 / 1024).toFixed(2));

    return {
      fs: drive.fs,
      type: drive.type,
      sizeGB,
      usedGB,
      availableGB,
      percentUsed: parseFloat(drive.use.toFixed(2)),
      mount: drive.mount,
    };
  });
}
