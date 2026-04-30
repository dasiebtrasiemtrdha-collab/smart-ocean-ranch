export type AreaStatus = 'normal' | 'warning' | 'danger';
export type DeviceStatus = 'online' | 'offline' | 'warning';
export type AlarmLevel = 'emergency' | 'important' | 'normal';
export type AlarmStatus = 'unhandled' | 'processing' | 'handled';
export type TaskStatus = 'pending' | 'running' | 'completed';
export type DeviceType = 'camera' | 'buoy' | 'water_sensor' | 'feeder' | 'oxygen' | 'usv';
export type QualityStatus = 'normal' | 'warning' | 'danger';
export type DiseaseRisk = 'low' | 'medium' | 'high';

export interface Area {
  id: string;
  name: string;
  type: string;
  cageCount: number;
  species: string[];
  fishStock: number;
  location: { x: number; y: number };
  waterBody: number;
  feedPoints: number;
  status: AreaStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface Device {
  id: string;
  name: string;
  type: DeviceType;
  areaId: string;
  areaName?: string;
  status: DeviceStatus;
  battery: number;
  depth?: number | null;
  latitude?: number;
  longitude?: number;
  lastUpdate: string;
  position: { x: number; y: number };
}

export interface WaterMetric {
  key: string;
  label: string;
  value: number;
  unit: string;
  min: number;
  max: number;
  status: QualityStatus;
  history: number[];
}

export type WaterQuality = Record<string, WaterMetric[]>;

export interface Alarm {
  id: string;
  time: string;
  areaId: string;
  areaName: string;
  deviceId?: string | null;
  deviceName?: string;
  content: string;
  level: AlarmLevel;
  status: AlarmStatus;
  handledAt?: string | null;
  handler?: string | null;
  remark?: string | null;
}

export interface VideoFeed {
  id: string;
  name: string;
  code: string;
  areaId: string;
  areaName?: string;
  deviceId: string;
  streamUrl: string;
  status: DeviceStatus;
  type: string;
  depth?: number | null;
}

export interface WeatherData {
  weather: string;
  temperature: number;
  windSpeed: number;
  waveHeight: number;
  tideLevel: number;
  windDirection: string;
  currentDirection: number;
  currentSpeed: number;
  visibility: number;
  humidity: number;
  forecast: Array<{ time: string; weather: string; temp: number }>;
}

export interface AnalysisData {
  growthTrend: number[];
  feedAmount: number;
  feedTimes: number;
  abnormalBehaviors: number;
  dailyDeaths: number;
  diseaseRisk: DiseaseRisk;
  activityScore: number;
  yieldEstimate: number;
  averageWeight: number;
}

export interface PatrolTask {
  id: string;
  name: string;
  areaId: string;
  areaName: string;
  content: string;
  planTime: string;
  plannedTime: string;
  status: TaskStatus;
  assignee: string;
  description?: string | null;
}

export interface DashboardSummary {
  onlineDeviceCount: number;
  totalDeviceCount: number;
  onlineRate: number;
  todayAlarmCount: number;
  alarmIncrease: number;
  fishActivity: number;
  estimatedYield: number;
  yieldIncrease: number;
  weatherSummary: {
    weather: string;
    temperature: number;
    humidity: number;
    windSpeed: number;
    waveHeight: number;
  } | null;
}
