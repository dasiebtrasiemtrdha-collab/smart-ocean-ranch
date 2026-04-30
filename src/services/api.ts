import type { Alarm, AlarmStatus, DashboardSummary, DeviceStatus, TaskStatus } from '../types';

const defaultApiBaseUrl = import.meta.env.PROD
  ? 'https://smart-ocean-ranch-api.onrender.com/api'
  : 'http://localhost:3001/api';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? defaultApiBaseUrl;

interface ApiEnvelope<T> {
  code: number;
  message: string;
  data: T;
}

export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {})
    },
    ...init
  });
  const payload = await response.json().catch(() => null) as ApiEnvelope<T> | null;
  if (!response.ok || !payload || payload.code !== 0) {
    throw new Error(payload?.message ?? `请求失败：${response.status}`);
  }
  return payload.data;
}

const json = (body: unknown) => JSON.stringify(body);

export const api = {
  health: () => request<{ status: string; time: string }>('/health'),
  dashboardSummary: () => request<DashboardSummary>('/dashboard/summary'),

  areas: () => request<unknown[]>('/areas'),
  area: (id: string) => request<unknown>(`/areas/${id}`),
  createArea: (body: Record<string, unknown>) => request<unknown>('/areas', { method: 'POST', body: json(body) }),
  updateArea: (id: string, body: Record<string, unknown>) => request<unknown>(`/areas/${id}`, { method: 'PATCH', body: json(body) }),
  deleteArea: (id: string) => request<{ id: string }>(`/areas/${id}`, { method: 'DELETE' }),

  devices: (query = '') => request<unknown[]>(`/devices${query}`),
  device: (id: string) => request<unknown>(`/devices/${id}`),
  createDevice: (body: Record<string, unknown>) => request<unknown>('/devices', { method: 'POST', body: json(body) }),
  updateDevice: (id: string, body: Record<string, unknown>) => request<unknown>(`/devices/${id}`, { method: 'PATCH', body: json(body) }),
  deleteDevice: (id: string) => request<{ id: string }>(`/devices/${id}`, { method: 'DELETE' }),

  waterLatest: (areaId: string) => request<unknown>(`/water-quality/latest?areaId=${encodeURIComponent(areaId)}`),
  waterHistory: (areaId: string, hours = 24) => request<unknown[]>(`/water-quality/history?areaId=${encodeURIComponent(areaId)}&hours=${hours}`),
  reportWater: (body: Record<string, unknown>) => request<unknown>('/water-quality/report', { method: 'POST', body: json(body) }),

  alarms: (query = '') => request<Alarm[]>(`/alarms${query}`),
  alarm: (id: string) => request<Alarm>(`/alarms/${id}`),
  createAlarm: (body: Record<string, unknown>) => request<Alarm>('/alarms', { method: 'POST', body: json(body) }),
  updateAlarm: (id: string, body: Partial<Alarm>) => request<Alarm>(`/alarms/${id}`, { method: 'PATCH', body: json(body) }),
  handleAlarm: (id: string, handler = '管理员', remark = '已现场处理，设备恢复正常') => request<Alarm>(`/alarms/${id}/handle`, { method: 'PATCH', body: json({ handler, remark }) }),
  deleteAlarm: (id: string) => request<{ id: string }>(`/alarms/${id}`, { method: 'DELETE' }),

  videos: (query = '') => request<unknown[]>(`/videos${query}`),
  video: (id: string) => request<unknown>(`/videos/${id}`),
  updateVideo: (id: string, body: { status?: DeviceStatus; [key: string]: unknown }) => request<unknown>(`/videos/${id}`, { method: 'PATCH', body: json(body) }),

  weatherLatest: () => request<unknown>('/weather/latest'),
  weatherHistory: (hours = 24) => request<unknown[]>(`/weather/history?hours=${hours}`),
  reportWeather: (body: Record<string, unknown>) => request<unknown>('/weather/report', { method: 'POST', body: json(body) }),

  analysisLatest: (areaId = 'all') => request<unknown>(`/analysis/latest?areaId=${encodeURIComponent(areaId)}`),
  analysisHistory: (areaId = 'all', days = 30) => request<unknown[]>(`/analysis/history?areaId=${encodeURIComponent(areaId)}&days=${days}`),
  reportAnalysis: (body: Record<string, unknown>) => request<unknown>('/analysis/report', { method: 'POST', body: json(body) }),

  patrolTasks: (query = '') => request<unknown[]>(`/patrol-tasks${query}`),
  patrolTask: (id: string) => request<unknown>(`/patrol-tasks/${id}`),
  createPatrolTask: (body: Record<string, unknown>) => request<unknown>('/patrol-tasks', { method: 'POST', body: json(body) }),
  updatePatrolTask: (id: string, body: Record<string, unknown>) => request<unknown>(`/patrol-tasks/${id}`, { method: 'PATCH', body: json(body) }),
  updatePatrolStatus: (id: string, status: TaskStatus) => request<unknown>(`/patrol-tasks/${id}/status`, { method: 'PATCH', body: json({ status }) }),
  deletePatrolTask: (id: string) => request<{ id: string }>(`/patrol-tasks/${id}`, { method: 'DELETE' })
};
