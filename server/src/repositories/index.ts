import type { Prisma } from '@prisma/client';
import { prisma } from '../utils/prisma.js';

export const areaRepository = {
  findMany: () => prisma.area.findMany({ orderBy: { createdAt: 'asc' } }),
  findById: (id: string) => prisma.area.findUnique({ where: { id } }),
  create: (data: Prisma.AreaUncheckedCreateInput) => prisma.area.create({ data }),
  update: (id: string, data: Prisma.AreaUncheckedUpdateInput) => prisma.area.update({ where: { id }, data }),
  remove: (id: string) => prisma.area.delete({ where: { id } })
};

export const deviceRepository = {
  findMany: (where: Prisma.DeviceWhereInput = {}) => prisma.device.findMany({ where, include: { area: true }, orderBy: { name: 'asc' } }),
  findById: (id: string) => prisma.device.findUnique({ where: { id }, include: { area: true } }),
  create: (data: Prisma.DeviceUncheckedCreateInput) => prisma.device.create({ data, include: { area: true } }),
  update: (id: string, data: Prisma.DeviceUncheckedUpdateInput) => prisma.device.update({ where: { id }, data, include: { area: true } }),
  remove: (id: string) => prisma.device.delete({ where: { id } })
};

export const waterQualityRepository = {
  latest: (areaId: string) => prisma.waterQualityRecord.findFirst({ where: { areaId }, include: { area: true }, orderBy: { recordedAt: 'desc' } }),
  history: (areaId: string, since: Date) => prisma.waterQualityRecord.findMany({ where: { areaId, recordedAt: { gte: since } }, include: { area: true }, orderBy: { recordedAt: 'asc' } }),
  create: (data: Prisma.WaterQualityRecordUncheckedCreateInput) => prisma.waterQualityRecord.create({ data, include: { area: true } })
};

export const alarmRepository = {
  findMany: (where: Prisma.AlarmWhereInput = {}) => prisma.alarm.findMany({ where, include: { area: true, device: true }, orderBy: { time: 'desc' } }),
  findById: (id: string) => prisma.alarm.findUnique({ where: { id }, include: { area: true, device: true } }),
  findOpenDuplicate: (areaId: string, deviceId: string | undefined, content: string) => {
    const contentKey = content.split('（')[0].split('，')[0];
    return prisma.alarm.findFirst({
      where: { areaId, deviceId, content: { startsWith: contentKey }, status: { not: 'handled' } },
      include: { area: true, device: true },
      orderBy: { time: 'desc' }
    });
  },
  create: (data: Prisma.AlarmUncheckedCreateInput) => prisma.alarm.create({ data, include: { area: true, device: true } }),
  update: (id: string, data: Prisma.AlarmUncheckedUpdateInput) => prisma.alarm.update({ where: { id }, data, include: { area: true, device: true } }),
  remove: (id: string) => prisma.alarm.delete({ where: { id } })
};

export const videoRepository = {
  findMany: (where: Prisma.VideoSourceWhereInput = {}) => prisma.videoSource.findMany({ where, include: { area: true, device: true }, orderBy: { id: 'asc' } }),
  findById: (id: string) => prisma.videoSource.findUnique({ where: { id }, include: { area: true, device: true } }),
  update: (id: string, data: Prisma.VideoSourceUncheckedUpdateInput) => prisma.videoSource.update({ where: { id }, data, include: { area: true, device: true } })
};

export const weatherRepository = {
  latest: () => prisma.weatherRecord.findFirst({ orderBy: { recordedAt: 'desc' } }),
  history: (since: Date) => prisma.weatherRecord.findMany({ where: { recordedAt: { gte: since } }, orderBy: { recordedAt: 'asc' } }),
  create: (data: Prisma.WeatherRecordUncheckedCreateInput) => prisma.weatherRecord.create({ data })
};

export const analysisRepository = {
  latest: (areaId: string) => prisma.analysisRecord.findFirst({ where: { areaId }, include: { area: true }, orderBy: { recordedAt: 'desc' } }),
  history: (where: Prisma.AnalysisRecordWhereInput) => prisma.analysisRecord.findMany({ where, include: { area: true }, orderBy: { recordedAt: 'asc' } }),
  create: (data: Prisma.AnalysisRecordUncheckedCreateInput) => prisma.analysisRecord.create({ data, include: { area: true } })
};

export const patrolRepository = {
  findMany: (where: Prisma.PatrolTaskWhereInput = {}) => prisma.patrolTask.findMany({ where, include: { area: true }, orderBy: { plannedTime: 'asc' } }),
  findById: (id: string) => prisma.patrolTask.findUnique({ where: { id }, include: { area: true } }),
  create: (data: Prisma.PatrolTaskUncheckedCreateInput) => prisma.patrolTask.create({ data, include: { area: true } }),
  update: (id: string, data: Prisma.PatrolTaskUncheckedUpdateInput) => prisma.patrolTask.update({ where: { id }, data, include: { area: true } }),
  remove: (id: string) => prisma.patrolTask.delete({ where: { id } })
};
