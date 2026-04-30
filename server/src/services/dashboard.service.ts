import { prisma } from '../utils/prisma.js';
import { average, round } from '../utils/math.js';

async function latestAnalysisByArea() {
  const areas = await prisma.area.findMany({ select: { id: true } });
  return Promise.all(areas.map((area) => prisma.analysisRecord.findFirst({
    where: { areaId: area.id },
    orderBy: { recordedAt: 'desc' }
  })));
}

export const dashboardService = {
  async getSummary() {
    const [totalDeviceCount, onlineDeviceCount, todayAlarmCount, yesterdayAlarmCount, weather, analysisRecords] = await Promise.all([
      prisma.device.count(),
      prisma.device.count({ where: { status: 'online' } }),
      prisma.alarm.count({ where: { time: { gte: new Date(new Date().setHours(0, 0, 0, 0)) } } }),
      prisma.alarm.count({
        where: {
          time: {
            gte: new Date(new Date(new Date().setDate(new Date().getDate() - 1)).setHours(0, 0, 0, 0)),
            lt: new Date(new Date().setHours(0, 0, 0, 0))
          }
        }
      }),
      prisma.weatherRecord.findFirst({ orderBy: { recordedAt: 'desc' } }),
      latestAnalysisByArea()
    ]);

    const validAnalysis = analysisRecords.filter((record): record is NonNullable<typeof record> => Boolean(record));
    const estimatedYield = round(validAnalysis.reduce((sum, record) => sum + record.estimatedYield, 0), 1);

    return {
      onlineDeviceCount,
      totalDeviceCount,
      onlineRate: totalDeviceCount ? round((onlineDeviceCount / totalDeviceCount) * 100, 1) : 0,
      todayAlarmCount,
      alarmIncrease: todayAlarmCount - yesterdayAlarmCount,
      fishActivity: Math.round(average(validAnalysis.map((record) => record.fishActivity))),
      estimatedYield,
      yieldIncrease: 2.6,
      weatherSummary: weather ? {
        weather: weather.weather,
        temperature: weather.temperature,
        humidity: weather.humidity,
        windSpeed: weather.windSpeed,
        waveHeight: weather.waveHeight
      } : null
    };
  }
};
