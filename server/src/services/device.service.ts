import { deviceRepository } from '../repositories/index.js';
import { emitDashboardUpdate, emitEvent } from '../socket.js';
import { notFound } from '../utils/httpError.js';
import { alarmService } from './alarm.service.js';

const criticalTypes = new Set(['camera', 'water_sensor', 'feeder']);

function shouldAlert(type: string, status?: string) {
  return status === 'offline' && criticalTypes.has(type);
}

export const deviceService = {
  async list(filters: { areaId?: string; type?: string; status?: string }) {
    return deviceRepository.findMany({
      ...(filters.areaId ? { areaId: filters.areaId } : {}),
      ...(filters.type ? { type: filters.type } : {}),
      ...(filters.status ? { status: filters.status } : {})
    });
  },

  async get(id: string) {
    const device = await deviceRepository.findById(id);
    if (!device) throw notFound('设备不存在');
    return device;
  },

  async create(input: {
    id?: string;
    name: string;
    type: string;
    areaId: string;
    status?: string;
    battery: number;
    depth?: number | null;
    latitude: number;
    longitude: number;
  }) {
    const device = await deviceRepository.create({
      id: input.id ?? `DEV-${Date.now()}`,
      name: input.name,
      type: input.type,
      areaId: input.areaId,
      status: input.status ?? 'online',
      battery: input.battery,
      depth: input.depth,
      latitude: input.latitude,
      longitude: input.longitude,
      lastUpdate: new Date()
    });
    emitEvent('device:update', device);
    await emitDashboardUpdate();
    return device;
  },

  async update(id: string, input: Record<string, unknown>) {
    const device = await deviceRepository.update(id, {
      ...input,
      lastUpdate: new Date()
    });
    emitEvent('device:update', device);
    if (shouldAlert(device.type, device.status)) {
      await alarmService.raiseSystemAlarm({
        areaId: device.areaId,
        deviceId: device.id,
        content: `${device.name}离线，请检查供电和通信链路`,
        level: 'important'
      });
    }
    await emitDashboardUpdate();
    return device;
  },

  async remove(id: string) {
    await this.get(id);
    await deviceRepository.remove(id);
    await emitDashboardUpdate();
    return { id };
  }
};
