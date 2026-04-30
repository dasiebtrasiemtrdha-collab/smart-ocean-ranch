import { areaRepository, waterQualityRepository } from '../repositories/index.js';
import { emitDashboardUpdate, emitEvent } from '../socket.js';
import { average, round } from '../utils/math.js';
import { alarmService } from './alarm.service.js';

function qualityStatus(input: { dissolvedOxygen: number; turbidity: number; ph: number; temperature: number }) {
  if (input.ph < 6.8 || input.ph > 8.5) return 'danger';
  if (input.dissolvedOxygen < 4.5 || input.turbidity > 35 || input.temperature > 24.5) return 'warning';
  return 'normal';
}

async function raiseWaterAlarms(record: {
  areaId: string;
  dissolvedOxygen: number;
  turbidity: number;
  ph: number;
  temperature: number;
}) {
  if (record.dissolvedOxygen < 4.5) {
    await alarmService.raiseSystemAlarm({
      areaId: record.areaId,
      content: `溶解氧偏低（${record.dissolvedOxygen} mg/L），建议启动增氧联动`,
      level: 'important'
    });
  }
  if (record.turbidity > 35) {
    await alarmService.raiseSystemAlarm({
      areaId: record.areaId,
      content: `浊度偏高（${record.turbidity} NTU），建议检查潮流和投喂残饵`,
      level: 'important'
    });
  }
  if (record.ph < 6.8 || record.ph > 8.5) {
    await alarmService.raiseSystemAlarm({
      areaId: record.areaId,
      content: `pH 异常（${record.ph}），请立即复测水样`,
      level: 'emergency'
    });
  }
  if (record.temperature > 24.5) {
    await alarmService.raiseSystemAlarm({
      areaId: record.areaId,
      content: `水温偏高（${record.temperature} ℃），关注鱼群应激反应`,
      level: 'normal'
    });
  }
}

function aggregateLatest(records: NonNullable<Awaited<ReturnType<typeof waterQualityRepository.latest>>>[]) {
  return {
    id: 'all',
    areaId: 'all',
    areaName: '全局视图',
    temperature: round(average(records.map((record) => record.temperature))),
    salinity: round(average(records.map((record) => record.salinity))),
    dissolvedOxygen: round(average(records.map((record) => record.dissolvedOxygen))),
    ph: round(average(records.map((record) => record.ph))),
    turbidity: round(average(records.map((record) => record.turbidity))),
    status: records.some((record) => record.status === 'danger') ? 'danger' : records.some((record) => record.status === 'warning') ? 'warning' : 'normal',
    recordedAt: new Date().toISOString()
  };
}

export const waterQualityService = {
  async latest(areaId?: string) {
    if (areaId && areaId !== 'all') return waterQualityRepository.latest(areaId);
    const areas = await areaRepository.findMany();
    const records = (await Promise.all(areas.map((area) => waterQualityRepository.latest(area.id))))
      .filter((record): record is NonNullable<typeof record> => Boolean(record));
    return aggregateLatest(records);
  },

  async history(areaId: string, hours = 24) {
    const since = new Date(Date.now() - hours * 60 * 60 * 1000);
    if (areaId === 'all') {
      const areas = await areaRepository.findMany();
      const histories = await Promise.all(areas.map((area) => waterQualityRepository.history(area.id, since)));
      return histories.flat().sort((a, b) => a.recordedAt.getTime() - b.recordedAt.getTime());
    }
    return waterQualityRepository.history(areaId, since);
  },

  async report(input: {
    areaId: string;
    temperature: number;
    salinity: number;
    dissolvedOxygen: number;
    ph: number;
    turbidity: number;
    recordedAt?: Date;
  }) {
    const status = qualityStatus(input);
    const record = await waterQualityRepository.create({
      ...input,
      status,
      recordedAt: input.recordedAt ?? new Date()
    });
    emitEvent('water-quality:update', {
      ...record,
      areaName: record.area.name
    });
    await raiseWaterAlarms(record);
    await emitDashboardUpdate();
    return record;
  }
};
