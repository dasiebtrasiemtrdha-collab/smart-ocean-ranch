import { weatherRepository } from '../repositories/index.js';
import { emitDashboardUpdate, emitEvent } from '../socket.js';
import { alarmService } from './alarm.service.js';

export const weatherService = {
  latest() {
    return weatherRepository.latest();
  },

  history(hours = 24) {
    return weatherRepository.history(new Date(Date.now() - hours * 60 * 60 * 1000));
  },

  async report(input: {
    weather: string;
    temperature: number;
    humidity: number;
    windSpeed: number;
    windDirection: string;
    waveHeight: number;
    tideLevel: number;
    currentDirection: number;
    currentSpeed: number;
    visibility: number;
    recordedAt?: Date;
  }) {
    const record = await weatherRepository.create({
      ...input,
      recordedAt: input.recordedAt ?? new Date()
    });
    emitEvent('weather:update', record);
    if (record.waveHeight > 1.5) {
      await alarmService.raiseSystemAlarm({
        areaId: 'a',
        content: `浪高超过安全阈值（${record.waveHeight} m），建议暂停外海巡检`,
        level: 'important'
      });
    }
    if (record.windSpeed > 10) {
      await alarmService.raiseSystemAlarm({
        areaId: 'a',
        content: `风速超过安全阈值（${record.windSpeed} m/s），请复核锚泊和巡检计划`,
        level: 'important'
      });
    }
    await emitDashboardUpdate();
    return record;
  }
};
