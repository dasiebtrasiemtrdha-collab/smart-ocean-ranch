import { deviceRepository } from '../repositories/index.js';
import { clamp } from '../utils/math.js';
import { deviceService } from '../services/device.service.js';

function nextStatus() {
  const value = Math.random();
  if (value > 0.985) return 'offline';
  if (value > 0.93) return 'warning';
  return 'online';
}

export function startDeviceSimulator() {
  return setInterval(async () => {
    try {
      const devices = await deviceRepository.findMany();
      const selected = devices.filter(() => Math.random() < 0.16).slice(0, 8);
      await Promise.all(selected.map((device) => deviceService.update(device.id, {
        status: nextStatus(),
        battery: Math.round(clamp(device.battery + (Math.random() - 0.58) * 3, 5, 100))
      })));
    } catch (error) {
      console.error('device simulator failed', error);
    }
  }, 5000);
}
