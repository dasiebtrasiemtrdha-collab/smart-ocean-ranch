import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const now = new Date();
const hoursAgo = (hours: number) => new Date(now.getTime() - hours * 60 * 60 * 1000);
const daysAgo = (days: number) => new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
const round = (value: number, digits = 2) => Number(value.toFixed(digits));

const areas = [
  { id: 'a', name: '深水网箱区 A', type: '深水网箱', cageCount: 12, species: '大黄鱼,鲈鱼', fishStock: 128600, location: '66,26', waterBody: 2.8, feedPoints: 4, status: 'warning' },
  { id: 'b', name: '深水网箱区 B', type: '深水网箱', cageCount: 10, species: '石斑鱼', fishStock: 92100, location: '55,44', waterBody: 2.2, feedPoints: 3, status: 'normal' },
  { id: 'c', name: '深水网箱区 C', type: '深水网箱', cageCount: 14, species: '鲷鱼,鲈鱼', fishStock: 143900, location: '75,55', waterBody: 3.1, feedPoints: 5, status: 'normal' },
  { id: 'shell', name: '贝类养殖区', type: '筏式养殖', cageCount: 0, species: '扇贝,牡蛎', fishStock: 76800, location: '34,58', waterBody: 2.4, feedPoints: 2, status: 'warning' },
  { id: 'algae', name: '藻类养殖区', type: '藻类绳筏', cageCount: 12, species: '海带,裙带菜', fishStock: 45100, location: '26,36', waterBody: 2.1, feedPoints: 2, status: 'normal' }
];

const deviceTypes = ['camera', 'buoy', 'water_sensor', 'feeder', 'oxygen', 'usv'] as const;
const deviceNameMap: Record<(typeof deviceTypes)[number], string> = {
  camera: '高清摄像头',
  buoy: '环境浮标',
  water_sensor: '水质传感器',
  feeder: '智能投喂机',
  oxygen: '增氧设备',
  usv: '无人巡检艇'
};

function statusForIndex(index: number) {
  if (index % 29 === 0) return 'offline';
  if (index % 11 === 0) return 'warning';
  return 'online';
}

async function main() {
  await prisma.patrolTask.deleteMany();
  await prisma.analysisRecord.deleteMany();
  await prisma.weatherRecord.deleteMany();
  await prisma.videoSource.deleteMany();
  await prisma.alarm.deleteMany();
  await prisma.waterQualityRecord.deleteMany();
  await prisma.device.deleteMany();
  await prisma.area.deleteMany();

  await prisma.area.createMany({ data: areas });

  const devices = areas.flatMap((area, areaIndex) => {
    const [xText, yText] = area.location.split(',');
    const x = Number(xText);
    const y = Number(yText);
    return Array.from({ length: 12 }, (_, localIndex) => {
      const globalIndex = areaIndex * 12 + localIndex + 1;
      const type = deviceTypes[localIndex % deviceTypes.length];
      return {
        id: `${type.toUpperCase().replace('_', '-')}-${area.id.toUpperCase()}-${String(localIndex + 1).padStart(2, '0')}`,
        name: `${area.name}${deviceNameMap[type]} ${String(localIndex + 1).padStart(2, '0')}`,
        type,
        areaId: area.id,
        status: statusForIndex(globalIndex),
        battery: Math.max(18, 96 - ((globalIndex * 7) % 74)),
        depth: ['camera', 'water_sensor', 'oxygen'].includes(type) ? round(6 + ((globalIndex * 1.7) % 22), 1) : null,
        latitude: round(26.08 + y / 1000 + localIndex * 0.0007, 6),
        longitude: round(122.28 + x / 1000 + localIndex * 0.0009, 6),
        lastUpdate: hoursAgo(globalIndex % 3)
      };
    });
  });
  await prisma.device.createMany({ data: devices });

  const waterRecords = areas.flatMap((area, areaIndex) => Array.from({ length: 24 }, (_, index) => {
    const temperature = round(18.1 + areaIndex * 0.42 + Math.sin(index / 3) * 1.1);
    const salinity = round(31.2 + areaIndex * 0.35 + Math.cos(index / 4) * 0.9);
    const dissolvedOxygen = round(6.8 - (area.status === 'warning' ? 0.8 : 0) + Math.sin(index / 5) * 0.75);
    const ph = round(7.75 + Math.cos(index / 6) * 0.18);
    const turbidity = round(9 + areaIndex * 3.5 + Math.sin(index / 2) * 4.2);
    return {
      areaId: area.id,
      temperature,
      salinity,
      dissolvedOxygen,
      ph,
      turbidity,
      status: dissolvedOxygen < 4.8 || turbidity > 35 ? 'warning' : 'normal',
      recordedAt: hoursAgo(23 - index)
    };
  }));
  await prisma.waterQualityRecord.createMany({ data: waterRecords });

  const importantDevices = devices.filter((item) => ['camera', 'water_sensor', 'feeder', 'oxygen'].includes(item.type)).slice(0, 12);
  const alarmContents = ['溶解氧偏低，建议联动增氧设备', '水下摄像头离线，需检查供电链路', '投喂机出料异常，需现场复核', '浊度偏高，疑似潮流扰动', 'pH 波动异常，建议复测水样', '浪高升高，巡检风险增加'];
  await prisma.alarm.createMany({
    data: Array.from({ length: 12 }, (_, index) => {
      const device = importantDevices[index % importantDevices.length];
      return {
        time: hoursAgo(index * 2 + 1),
        areaId: device.areaId,
        deviceId: device.id,
        content: alarmContents[index % alarmContents.length],
        level: index % 5 === 0 ? 'emergency' : index % 2 === 0 ? 'important' : 'normal',
        status: index % 4 === 0 ? 'handled' : index % 3 === 0 ? 'processing' : 'unhandled',
        handledAt: index % 4 === 0 ? hoursAgo(index) : null,
        handler: index % 4 === 0 ? '值班管理员' : null,
        remark: index % 4 === 0 ? '已完成现场核验，系统恢复稳定。' : null
      };
    })
  });

  const cameras = devices.filter((device) => device.type === 'camera').slice(0, 6);
  await prisma.videoSource.createMany({
    data: cameras.map((camera, index) => ({
      id: `video-${String(index + 1).padStart(2, '0')}`,
      name: `${camera.name}实时画面`,
      deviceId: camera.id,
      areaId: camera.areaId,
      streamUrl: `placeholder://ocean-ranch/${camera.id}`,
      status: camera.status === 'offline' ? 'offline' : 'online',
      type: index % 2 === 0 ? 'underwater' : 'surface'
    }))
  });

  await prisma.weatherRecord.createMany({
    data: Array.from({ length: 24 }, (_, index) => ({
      weather: index % 7 === 0 ? '小雨' : index % 5 === 0 ? '阴' : '多云',
      temperature: round(24.8 + Math.sin(index / 4) * 1.4),
      humidity: round(76 + Math.cos(index / 3) * 6),
      windSpeed: round(3.2 + Math.sin(index / 2.8) * 1.6),
      windDirection: ['东南风', '东风', '南风', '东北风'][index % 4],
      waveHeight: round(0.55 + Math.sin(index / 5) * 0.3),
      tideLevel: round(1.35 + Math.cos(index / 4) * 0.18),
      currentDirection: round(116 + Math.sin(index / 3) * 28),
      currentSpeed: round(0.42 + Math.cos(index / 5) * 0.12),
      visibility: round(12.4 + Math.sin(index / 6) * 1.8),
      recordedAt: hoursAgo(23 - index)
    }))
  });

  const analysisRecords = areas.flatMap((area, areaIndex) => Array.from({ length: 30 }, (_, index) => ({
    areaId: area.id,
    fishActivity: Math.round(76 + areaIndex * 2 + Math.sin(index / 4) * 9),
    estimatedYield: round(210 + areaIndex * 52 + index * 1.9),
    averageWeight: round(420 + areaIndex * 18 + index * 4.8),
    feedingAmount: round(320 + areaIndex * 36 + Math.sin(index / 3) * 24),
    feedingTimes: 3 + (index % 3),
    abnormalBehaviorCount: Math.max(0, Math.round(2 + Math.sin(index / 2) * 2)),
    deathCount: Math.max(8, Math.round(18 + areaIndex * 3 + Math.sin(index / 5) * 5)),
    diseaseRisk: index % 17 === 0 ? 'high' : index % 7 === 0 ? 'medium' : 'low',
    recordedAt: daysAgo(29 - index)
  })));
  await prisma.analysisRecord.createMany({ data: analysisRecords });

  const taskTemplates = [
    ['日常网箱巡检', '检查网衣、浮架、锚泊与防逃设施'],
    ['水质复测', '采集表层和 10m 水层水样，核验传感器读数'],
    ['投喂设备维护', '清理料仓、校准下料阀门并测试联动'],
    ['视频设备巡检', '检查镜头清洁度、供电和网络链路'],
    ['增氧联动测试', '检查增氧设备启停响应和电流曲线'],
    ['无人艇航线复核', '复核巡检航线、避障点和返航策略']
  ];
  await prisma.patrolTask.createMany({
    data: Array.from({ length: 12 }, (_, index) => {
      const area = areas[index % areas.length];
      const template = taskTemplates[index % taskTemplates.length];
      return {
        name: template[0],
        areaId: area.id,
        content: template[1],
        plannedTime: new Date(now.getTime() + (index + 1) * 2 * 60 * 60 * 1000),
        status: index % 5 === 0 ? 'completed' : index % 3 === 0 ? 'running' : 'pending',
        executor: ['张海洋', '李明', '王磊', '赵强', '陈澜', '周宁'][index % 6],
        description: `${area.name}${template[0]}，重点关注设备状态、水质趋势和现场安全。`
      };
    })
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
    console.log('Seed data initialized.');
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
