export const areaStatuses = ['normal', 'warning', 'danger'] as const;
export const deviceTypes = ['camera', 'buoy', 'water_sensor', 'feeder', 'oxygen', 'usv'] as const;
export const deviceStatuses = ['online', 'offline', 'warning'] as const;
export const alarmLevels = ['emergency', 'important', 'normal'] as const;
export const alarmStatuses = ['unhandled', 'processing', 'handled'] as const;
export const patrolStatuses = ['pending', 'running', 'completed'] as const;
export const qualityStatuses = ['normal', 'warning', 'danger'] as const;
export const diseaseRisks = ['low', 'medium', 'high'] as const;

export type AreaStatus = (typeof areaStatuses)[number];
export type DeviceType = (typeof deviceTypes)[number];
export type DeviceStatus = (typeof deviceStatuses)[number];
export type AlarmLevel = (typeof alarmLevels)[number];
export type AlarmStatus = (typeof alarmStatuses)[number];
export type PatrolStatus = (typeof patrolStatuses)[number];
export type QualityStatus = (typeof qualityStatuses)[number];
export type DiseaseRisk = (typeof diseaseRisks)[number];

export interface ApiResponse<T> {
  code: 0;
  message: 'success';
  data: T;
}
