import type { AlarmLevel, AlarmStatus } from '../types/domain.js';
import { alarmRepository } from '../repositories/index.js';
import { emitDashboardUpdate, emitEvent } from '../socket.js';
import { notFound } from '../utils/httpError.js';

export interface AlarmCreateInput {
  areaId: string;
  deviceId?: string;
  content: string;
  level: AlarmLevel;
  status?: AlarmStatus;
  time?: Date;
}

function enrichAlarm<T extends { area?: { name: string } | null }>(alarm: T) {
  return {
    ...alarm,
    areaName: alarm.area?.name ?? ''
  };
}

export const alarmService = {
  async list(filters: { level?: string; status?: string; areaId?: string }) {
    const alarms = await alarmRepository.findMany({
      ...(filters.level ? { level: filters.level } : {}),
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.areaId ? { areaId: filters.areaId } : {})
    });
    return alarms.map(enrichAlarm);
  },

  async get(id: string) {
    const alarm = await alarmRepository.findById(id);
    if (!alarm) throw notFound('告警不存在');
    return enrichAlarm(alarm);
  },

  async create(input: AlarmCreateInput) {
    const alarm = await alarmRepository.create({
      areaId: input.areaId,
      deviceId: input.deviceId,
      content: input.content,
      level: input.level,
      status: input.status ?? 'unhandled',
      time: input.time ?? new Date()
    });
    const enriched = enrichAlarm(alarm);
    emitEvent('alarm:new', enriched);
    await emitDashboardUpdate();
    return enriched;
  },

  async raiseSystemAlarm(input: AlarmCreateInput) {
    const existing = await alarmRepository.findOpenDuplicate(input.areaId, input.deviceId, input.content);
    if (existing) return enrichAlarm(existing);
    return this.create(input);
  },

  async update(id: string, input: Partial<AlarmCreateInput & { handler: string; remark: string }>) {
    const alarm = await alarmRepository.update(id, input);
    const enriched = enrichAlarm(alarm);
    emitEvent('alarm:update', enriched);
    await emitDashboardUpdate();
    return enriched;
  },

  async handle(id: string, handler: string, remark?: string) {
    const alarm = await alarmRepository.update(id, {
      status: 'handled',
      handler,
      remark,
      handledAt: new Date()
    });
    const enriched = enrichAlarm(alarm);
    emitEvent('alarm:update', enriched);
    await emitDashboardUpdate();
    return enriched;
  },

  async remove(id: string) {
    await alarmRepository.remove(id);
    await emitDashboardUpdate();
    return { id };
  }
};
