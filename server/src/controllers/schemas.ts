import { z } from 'zod';
import { alarmLevels, alarmStatuses, areaStatuses, deviceStatuses, deviceTypes, diseaseRisks, patrolStatuses } from '../types/domain.js';

const dateValue = z.preprocess((value) => value ? new Date(String(value)) : undefined, z.date().optional());

export const areaCreateSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1),
  type: z.string().min(1),
  cageCount: z.coerce.number().int().min(0),
  species: z.union([z.string(), z.array(z.string())]).transform((value) => Array.isArray(value) ? value.join(',') : value),
  fishStock: z.coerce.number().int().min(0),
  location: z.string().default('50,42'),
  waterBody: z.coerce.number().min(0).optional(),
  feedPoints: z.coerce.number().int().min(0).optional(),
  status: z.enum(areaStatuses).optional()
});
export const areaUpdateSchema = areaCreateSchema.partial();

export const deviceCreateSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1),
  type: z.enum(deviceTypes),
  areaId: z.string().min(1),
  status: z.enum(deviceStatuses).optional(),
  battery: z.coerce.number().int().min(0).max(100),
  depth: z.coerce.number().nullable().optional(),
  latitude: z.coerce.number(),
  longitude: z.coerce.number()
});
export const deviceUpdateSchema = deviceCreateSchema.partial();

export const waterReportSchema = z.object({
  areaId: z.string().min(1),
  temperature: z.coerce.number(),
  salinity: z.coerce.number(),
  dissolvedOxygen: z.coerce.number(),
  ph: z.coerce.number(),
  turbidity: z.coerce.number(),
  recordedAt: dateValue
});

export const alarmCreateSchema = z.object({
  areaId: z.string().min(1),
  deviceId: z.string().optional(),
  content: z.string().min(1),
  level: z.enum(alarmLevels),
  status: z.enum(alarmStatuses).optional(),
  time: dateValue
});
export const alarmUpdateSchema = alarmCreateSchema.partial().extend({
  handler: z.string().optional(),
  remark: z.string().optional()
});
export const alarmHandleSchema = z.object({
  handler: z.string().min(1),
  remark: z.string().optional()
});

export const videoUpdateSchema = z.object({
  name: z.string().optional(),
  deviceId: z.string().optional(),
  areaId: z.string().optional(),
  streamUrl: z.string().optional(),
  status: z.enum(deviceStatuses).optional(),
  type: z.string().optional()
});

export const weatherReportSchema = z.object({
  weather: z.string().min(1),
  temperature: z.coerce.number(),
  humidity: z.coerce.number(),
  windSpeed: z.coerce.number(),
  windDirection: z.string().min(1),
  waveHeight: z.coerce.number(),
  tideLevel: z.coerce.number(),
  currentDirection: z.coerce.number(),
  currentSpeed: z.coerce.number(),
  visibility: z.coerce.number(),
  recordedAt: dateValue
});

export const analysisReportSchema = z.object({
  areaId: z.string().min(1),
  fishActivity: z.coerce.number().int().min(0).max(100),
  estimatedYield: z.coerce.number().min(0),
  averageWeight: z.coerce.number().min(0),
  feedingAmount: z.coerce.number().min(0),
  feedingTimes: z.coerce.number().int().min(0),
  abnormalBehaviorCount: z.coerce.number().int().min(0),
  deathCount: z.coerce.number().int().min(0),
  diseaseRisk: z.enum(diseaseRisks),
  recordedAt: dateValue
});

export const patrolCreateSchema = z.object({
  name: z.string().min(1),
  areaId: z.string().min(1),
  content: z.string().min(1),
  plannedTime: z.preprocess((value) => new Date(String(value)), z.date()),
  status: z.enum(patrolStatuses).optional(),
  executor: z.string().min(1),
  description: z.string().optional()
});
export const patrolUpdateSchema = patrolCreateSchema.partial();
export const patrolStatusSchema = z.object({
  status: z.enum(patrolStatuses)
});
