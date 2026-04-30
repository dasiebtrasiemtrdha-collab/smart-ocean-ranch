import { analysisRepository, areaRepository } from '../repositories/index.js';
import { emitDashboardUpdate, emitEvent } from '../socket.js';
import { average, round } from '../utils/math.js';
import { alarmService } from './alarm.service.js';

async function latestRecords() {
  const areas = await areaRepository.findMany();
  return (await Promise.all(areas.map((area) => analysisRepository.latest(area.id))))
    .filter((record): record is NonNullable<typeof record> => Boolean(record));
}

function aggregate(records: Awaited<ReturnType<typeof latestRecords>>) {
  return {
    id: 'all',
    areaId: 'all',
    areaName: '全局视图',
    fishActivity: Math.round(average(records.map((record) => record.fishActivity))),
    estimatedYield: round(records.reduce((sum, record) => sum + record.estimatedYield, 0), 1),
    averageWeight: round(average(records.map((record) => record.averageWeight)), 1),
    feedingAmount: round(records.reduce((sum, record) => sum + record.feedingAmount, 0), 1),
    feedingTimes: Math.round(average(records.map((record) => record.feedingTimes))),
    abnormalBehaviorCount: records.reduce((sum, record) => sum + record.abnormalBehaviorCount, 0),
    deathCount: records.reduce((sum, record) => sum + record.deathCount, 0),
    diseaseRisk: records.some((record) => record.diseaseRisk === 'high') ? 'high' : records.some((record) => record.diseaseRisk === 'medium') ? 'medium' : 'low',
    recordedAt: new Date().toISOString()
  };
}

export const analysisService = {
  async latest(areaId?: string) {
    if (areaId && areaId !== 'all') return analysisRepository.latest(areaId);
    return aggregate(await latestRecords());
  },

  history(areaId: string | undefined, days = 30) {
    return analysisRepository.history({
      ...(areaId && areaId !== 'all' ? { areaId } : {}),
      recordedAt: { gte: new Date(Date.now() - days * 24 * 60 * 60 * 1000) }
    });
  },

  async report(input: {
    areaId: string;
    fishActivity: number;
    estimatedYield: number;
    averageWeight: number;
    feedingAmount: number;
    feedingTimes: number;
    abnormalBehaviorCount: number;
    deathCount: number;
    diseaseRisk: string;
    recordedAt?: Date;
  }) {
    const record = await analysisRepository.create({
      ...input,
      recordedAt: input.recordedAt ?? new Date()
    });
    emitEvent('analysis:update', { ...record, areaName: record.area.name });
    if (record.deathCount >= 45 || record.diseaseRisk === 'high') {
      await alarmService.raiseSystemAlarm({
        areaId: record.areaId,
        content: `死亡预警升高（${record.deathCount} 尾），建议开展病害排查`,
        level: 'emergency'
      });
    }
    await emitDashboardUpdate();
    return record;
  }
};
