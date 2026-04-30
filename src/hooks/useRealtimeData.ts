import { useCallback, useEffect, useMemo, useState } from 'react';
import dayjs from 'dayjs';
import { api } from '../services/api';
import { socket } from '../services/socket';
import type { Alarm, AnalysisData, Area, DashboardSummary, Device, DeviceStatus, DeviceType, PatrolTask, QualityStatus, TaskStatus, VideoFeed, WaterMetric, WaterQuality, WeatherData } from '../types';

const emptyWeather: WeatherData = {
  weather: '连接中',
  temperature: 0,
  windSpeed: 0,
  waveHeight: 0,
  tideLevel: 0,
  windDirection: '-',
  currentDirection: 0,
  currentSpeed: 0,
  visibility: 0,
  humidity: 0,
  forecast: []
};

const emptyAnalysis: AnalysisData = {
  growthTrend: [],
  feedAmount: 0,
  feedTimes: 0,
  abnormalBehaviors: 0,
  dailyDeaths: 0,
  diseaseRisk: 'low',
  activityScore: 0,
  yieldEstimate: 0,
  averageWeight: 0
};

const emptySummary: DashboardSummary = {
  onlineDeviceCount: 0,
  totalDeviceCount: 0,
  onlineRate: 0,
  todayAlarmCount: 0,
  alarmIncrease: 0,
  fishActivity: 0,
  estimatedYield: 0,
  yieldIncrease: 0,
  weatherSummary: null
};

const toNumber = (value: unknown, fallback = 0) => Number.isFinite(Number(value)) ? Number(value) : fallback;
const round = (value: number, digits = 2) => Number(value.toFixed(digits));
const average = (values: number[]) => values.length ? values.reduce((sum, item) => sum + item, 0) / values.length : 0;

function parseLocation(value: unknown) {
  if (typeof value === 'string') {
    const [x, y] = value.split(',').map((item) => Number(item.trim()));
    if (Number.isFinite(x) && Number.isFinite(y)) return { x, y };
  }
  if (value && typeof value === 'object' && 'x' in value && 'y' in value) {
    return { x: toNumber((value as { x: unknown }).x, 50), y: toNumber((value as { y: unknown }).y, 42) };
  }
  return { x: 50, y: 42 };
}

function transformArea(row: any): Area {
  return {
    id: row.id,
    name: row.name,
    type: row.type,
    cageCount: toNumber(row.cageCount),
    species: Array.isArray(row.species) ? row.species : String(row.species ?? '').split(',').filter(Boolean),
    fishStock: toNumber(row.fishStock),
    location: parseLocation(row.location),
    waterBody: toNumber(row.waterBody),
    feedPoints: toNumber(row.feedPoints),
    status: row.status ?? 'normal',
    createdAt: row.createdAt,
    updatedAt: row.updatedAt
  };
}

function buildAllArea(items: Area[]): Area {
  return {
    id: 'all',
    name: '全局视图',
    type: 'overview',
    cageCount: items.reduce((sum, area) => sum + area.cageCount, 0),
    species: Array.from(new Set(items.flatMap((area) => area.species))),
    fishStock: items.reduce((sum, area) => sum + area.fishStock, 0),
    location: { x: 50, y: 42 },
    waterBody: round(items.reduce((sum, area) => sum + area.waterBody, 0), 1),
    feedPoints: items.reduce((sum, area) => sum + area.feedPoints, 0),
    status: items.some((area) => area.status === 'danger') ? 'danger' : items.some((area) => area.status === 'warning') ? 'warning' : 'normal'
  };
}

function devicePosition(row: any, areas: Area[]) {
  const area = areas.find((item) => item.id === row.areaId);
  const seed = String(row.id ?? '').split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return {
    x: Math.max(8, Math.min(84, (area?.location.x ?? 48) + ((seed % 13) - 6))),
    y: Math.max(12, Math.min(78, (area?.location.y ?? 42) + (((seed / 3) % 11) - 5)))
  };
}

function transformDevice(row: any, areas: Area[]): Device {
  return {
    id: row.id,
    name: row.name,
    type: row.type as DeviceType,
    areaId: row.areaId,
    areaName: row.area?.name,
    status: row.status as DeviceStatus,
    battery: toNumber(row.battery),
    depth: row.depth,
    latitude: row.latitude,
    longitude: row.longitude,
    lastUpdate: row.lastUpdate ?? row.updatedAt ?? new Date().toISOString(),
    position: devicePosition(row, areas)
  };
}

function metricStatus(key: string, value: number): QualityStatus {
  if (key === 'oxygen' && value < 4.5) return 'danger';
  if (key === 'oxygen' && value < 4.8) return 'warning';
  if (key === 'turbidity' && value > 35) return 'warning';
  if (key === 'ph' && (value < 6.8 || value > 8.5)) return 'danger';
  if (key === 'temp' && value > 24.5) return 'warning';
  return 'normal';
}

const metricConfig = [
  ['temp', '水温', 'temperature', '℃', 15, 25],
  ['salinity', '盐度', 'salinity', 'PSU', 25, 35],
  ['oxygen', '溶解氧', 'dissolvedOxygen', 'mg/L', 4, 10],
  ['ph', 'pH值', 'ph', '', 6.8, 8.5],
  ['turbidity', '浊度', 'turbidity', 'NTU', 0, 50]
] as const;

function toMetrics(latest: any, history: any[]): WaterMetric[] {
  return metricConfig.map(([key, label, field, unit, min, max]) => {
    const value = round(toNumber(latest?.[field]));
    const data = history.map((item) => round(toNumber(item?.[field]))).slice(-24);
    return {
      key,
      label,
      value,
      unit,
      min,
      max,
      status: metricStatus(key, value),
      history: data.length ? data : Array.from({ length: 24 }, () => value)
    };
  });
}

function aggregateMetrics(groups: WaterMetric[][]): WaterMetric[] {
  if (!groups.length) return [];
  return metricConfig.map(([key, label, _field, unit, min, max], index) => {
    const values = groups.map((metrics) => metrics[index]?.value ?? 0);
    const value = round(average(values));
    const maxLength = Math.max(...groups.map((metrics) => metrics[index]?.history.length ?? 0), 0);
    const history = Array.from({ length: maxLength || 24 }, (_, point) => round(average(groups.map((metrics) => metrics[index]?.history[point] ?? metrics[index]?.value ?? 0))));
    return { key, label, value, unit, min, max, status: metricStatus(key, value), history };
  });
}

function updateMetrics(metrics: WaterMetric[] | undefined, record: any) {
  const base = metrics?.length ? metrics : toMetrics(record, []);
  return metricConfig.map(([key, label, field, unit, min, max], index) => {
    const value = round(toNumber(record?.[field]));
    const prev = base[index];
    return {
      key,
      label,
      value,
      unit,
      min,
      max,
      status: metricStatus(key, value),
      history: [...(prev?.history ?? []).slice(-23), value]
    };
  });
}

function transformAlarm(row: any): Alarm {
  return {
    id: row.id,
    time: row.time ?? row.createdAt,
    areaId: row.areaId,
    areaName: row.areaName ?? row.area?.name ?? row.areaId,
    deviceId: row.deviceId,
    deviceName: row.device?.name,
    content: row.content,
    level: row.level,
    status: row.status,
    handledAt: row.handledAt,
    handler: row.handler,
    remark: row.remark
  };
}

function transformVideo(row: any): VideoFeed {
  return {
    id: row.id,
    name: row.name,
    code: row.deviceId,
    areaId: row.areaId,
    areaName: row.area?.name,
    deviceId: row.deviceId,
    streamUrl: row.streamUrl,
    status: row.status,
    type: row.type,
    depth: row.device?.depth
  };
}

function transformWeather(row: any, history: any[] = []): WeatherData {
  const latest = row ?? {};
  const source = history.length ? history.slice(-4) : [latest, latest, latest, latest];
  return {
    weather: latest.weather ?? '多云',
    temperature: round(toNumber(latest.temperature)),
    windSpeed: round(toNumber(latest.windSpeed)),
    waveHeight: round(toNumber(latest.waveHeight)),
    tideLevel: round(toNumber(latest.tideLevel)),
    windDirection: latest.windDirection ?? '-',
    currentDirection: round(toNumber(latest.currentDirection), 0),
    currentSpeed: round(toNumber(latest.currentSpeed)),
    visibility: round(toNumber(latest.visibility)),
    humidity: round(toNumber(latest.humidity), 1),
    forecast: source.map((item, index) => ({
      time: dayjs(item.recordedAt ?? Date.now()).add(index + 1, 'hour').format('HH:mm'),
      weather: item.weather ?? latest.weather ?? '多云',
      temp: Math.round(toNumber(item.temperature, latest.temperature ?? 0))
    }))
  };
}

function transformAnalysis(row: any, history: any[] = []): AnalysisData {
  const trend = history.length ? history.slice(-11).map((item) => Math.round(toNumber(item.averageWeight, item.estimatedYield))) : [];
  return {
    growthTrend: trend,
    feedAmount: Math.round(toNumber(row?.feedingAmount)),
    feedTimes: Math.round(toNumber(row?.feedingTimes)),
    abnormalBehaviors: Math.round(toNumber(row?.abnormalBehaviorCount)),
    dailyDeaths: Math.round(toNumber(row?.deathCount)),
    diseaseRisk: row?.diseaseRisk ?? 'low',
    activityScore: Math.round(toNumber(row?.fishActivity)),
    yieldEstimate: Math.round(toNumber(row?.estimatedYield)),
    averageWeight: round(toNumber(row?.averageWeight), 1)
  };
}

function transformPatrol(row: any): PatrolTask {
  return {
    id: row.id,
    name: row.name,
    areaId: row.areaId,
    areaName: row.area?.name ?? row.areaName ?? row.areaId,
    content: row.content,
    planTime: dayjs(row.plannedTime).format('MM-DD HH:mm'),
    plannedTime: row.plannedTime,
    status: row.status as TaskStatus,
    assignee: row.executor ?? row.assignee,
    description: row.description
  };
}

export function useRealtimeData() {
  const [currentTime, setCurrentTime] = useState(dayjs());
  const [areas, setAreas] = useState<Area[]>([buildAllArea([])]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [waterQuality, setWaterQuality] = useState<WaterQuality>({ all: [] });
  const [alarms, setAlarms] = useState<Alarm[]>([]);
  const [weather, setWeather] = useState<WeatherData>(emptyWeather);
  const [analysis, setAnalysis] = useState<AnalysisData>(emptyAnalysis);
  const [videos, setVideos] = useState<VideoFeed[]>([]);
  const [patrolTasks, setPatrolTasks] = useState<PatrolTask[]>([]);
  const [summary, setSummary] = useState<DashboardSummary>(emptySummary);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [socketConnected, setSocketConnected] = useState(socket.connected);

  const refreshWaterQuality = useCallback(async (farmAreas: Area[]) => {
    const entries = await Promise.all(farmAreas.map(async (area) => {
      const [latest, history] = await Promise.all([
        api.waterLatest(area.id),
        api.waterHistory(area.id, 24)
      ]);
      return [area.id, toMetrics(latest, history)] as const;
    }));
    const next = Object.fromEntries(entries) as WaterQuality;
    next.all = aggregateMetrics(Object.values(next));
    setWaterQuality(next);
  }, []);

  const refreshAnalysis = useCallback(async () => {
    const [latest, history] = await Promise.all([
      api.analysisLatest('all'),
      api.analysisHistory('all', 30)
    ]);
    setAnalysis(transformAnalysis(latest, history));
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [areaRows, summaryData, alarmRows, latestWeather, weatherHistory, videoRows, patrolRows] = await Promise.all([
        api.areas(),
        api.dashboardSummary(),
        api.alarms(),
        api.weatherLatest(),
        api.weatherHistory(24),
        api.videos(),
        api.patrolTasks()
      ]);
      const farmAreas = areaRows.map(transformArea);
      const nextAreas = [buildAllArea(farmAreas), ...farmAreas];
      const deviceRows = await api.devices();
      setAreas(nextAreas);
      setSummary(summaryData);
      setDevices(deviceRows.map((row) => transformDevice(row, nextAreas)));
      setAlarms(alarmRows.map(transformAlarm));
      setWeather(transformWeather(latestWeather, weatherHistory));
      setVideos(videoRows.map(transformVideo));
      setPatrolTasks(patrolRows.map(transformPatrol));
      await Promise.all([refreshWaterQuality(farmAreas), refreshAnalysis()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : '后端连接异常');
    } finally {
      setLoading(false);
    }
  }, [refreshAnalysis, refreshWaterQuality]);

  useEffect(() => {
    const timer = window.setInterval(() => setCurrentTime(dayjs()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    socket.connect();
    const onConnect = () => setSocketConnected(true);
    const onDisconnect = () => setSocketConnected(false);
    const onDashboard = (data: DashboardSummary) => setSummary(data);
    const onWater = (record: any) => {
      setWaterQuality((prev) => {
        const next: WaterQuality = { ...prev, [record.areaId]: updateMetrics(prev[record.areaId], record) };
        next.all = aggregateMetrics(Object.entries(next).filter(([id]) => id !== 'all').map(([, metrics]) => metrics));
        return next;
      });
    };
    const onDevice = (row: any) => setDevices((prev) => {
      const device = transformDevice(row, areas);
      const exists = prev.some((item) => item.id === device.id);
      return exists ? prev.map((item) => item.id === device.id ? device : item) : [...prev, device];
    });
    const onAlarmNew = (row: any) => setAlarms((prev) => [transformAlarm(row), ...prev.filter((item) => item.id !== row.id)].slice(0, 80));
    const onAlarmUpdate = (row: any) => setAlarms((prev) => prev.map((item) => item.id === row.id ? transformAlarm(row) : item));
    const onWeather = (row: any) => setWeather((prev) => transformWeather(row, [...prev.forecast.map((item) => ({ ...item, recordedAt: new Date().toISOString(), temperature: item.temp })), row]));
    const onAnalysis = () => refreshAnalysis();
    const onPatrol = (row: any) => setPatrolTasks((prev) => {
      if (row.deleted) return prev.filter((item) => item.id !== row.id);
      const task = transformPatrol(row);
      return prev.some((item) => item.id === task.id) ? prev.map((item) => item.id === task.id ? task : item) : [task, ...prev];
    });

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('dashboard:update', onDashboard);
    socket.on('water-quality:update', onWater);
    socket.on('device:update', onDevice);
    socket.on('alarm:new', onAlarmNew);
    socket.on('alarm:update', onAlarmUpdate);
    socket.on('weather:update', onWeather);
    socket.on('analysis:update', onAnalysis);
    socket.on('patrol:update', onPatrol);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('dashboard:update', onDashboard);
      socket.off('water-quality:update', onWater);
      socket.off('device:update', onDevice);
      socket.off('alarm:new', onAlarmNew);
      socket.off('alarm:update', onAlarmUpdate);
      socket.off('weather:update', onWeather);
      socket.off('analysis:update', onAnalysis);
      socket.off('patrol:update', onPatrol);
      socket.disconnect();
    };
  }, [areas, refreshAnalysis]);

  const deviceSummary = useMemo(() => {
    const total = summary.totalDeviceCount || devices.length;
    const online = summary.onlineDeviceCount || devices.filter((item) => item.status === 'online').length;
    const offline = devices.filter((item) => item.status === 'offline').length;
    const warning = Math.max(0, total - online - offline);
    return { total, online, offline, alarm: warning };
  }, [devices, summary]);

  const handleAlarm = useCallback(async (id: string) => {
    const alarm = await api.handleAlarm(id);
    setAlarms((prev) => prev.map((item) => item.id === id ? transformAlarm(alarm) : item));
    setSummary(await api.dashboardSummary());
  }, []);

  const updatePatrolStatus = useCallback(async (id: string, status: TaskStatus) => {
    const task = await api.updatePatrolStatus(id, status);
    setPatrolTasks((prev) => prev.map((item) => item.id === id ? transformPatrol(task) : item));
  }, []);

  return {
    currentTime,
    areas,
    waterQuality,
    devices,
    deviceSummary,
    alarms,
    weather,
    analysis,
    videos,
    patrolTasks,
    summary,
    loading,
    error,
    socketConnected,
    refresh,
    handleAlarm,
    updatePatrolStatus
  };
}
