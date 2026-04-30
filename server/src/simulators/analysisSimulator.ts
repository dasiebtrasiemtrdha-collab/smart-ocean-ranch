import { analysisRepository, areaRepository, waterQualityRepository, weatherRepository } from '../repositories/index.js';
import { clamp, jitter, round } from '../utils/math.js';
import { analysisService } from '../services/analysis.service.js';

function activityFromWater(oxygen: number, turbidity: number, waveHeight: number) {
  const oxygenScore = clamp((oxygen - 4) * 12, 0, 45);
  const clarityScore = clamp(35 - turbidity, 0, 30);
  const seaScore = clamp(25 - waveHeight * 8, 0, 25);
  return Math.round(clamp(oxygenScore + clarityScore + seaScore, 35, 96));
}

export function startAnalysisSimulator() {
  return setInterval(async () => {
    try {
      const [areas, weather] = await Promise.all([areaRepository.findMany(), weatherRepository.latest()]);
      await Promise.all(areas.map(async (area) => {
        const [latestAnalysis, latestWater] = await Promise.all([
          analysisRepository.latest(area.id),
          waterQualityRepository.latest(area.id)
        ]);
        const fishActivity = latestWater
          ? activityFromWater(latestWater.dissolvedOxygen, latestWater.turbidity, weather?.waveHeight ?? 0.6)
          : 82;
        const averageWeight = latestAnalysis ? jitter(latestAnalysis.averageWeight, 4.5, 360, 820, 1) : round(450 + Math.random() * 120, 1);
        const feedingAmount = round(clamp(fishActivity * averageWeight * area.fishStock / 10000000, 260, 1080), 1);
        const diseaseRisk = fishActivity < 55 || (latestWater?.dissolvedOxygen ?? 7) < 4.8 ? 'medium' : 'low';
        const deathCount = Math.round(clamp((latestAnalysis?.deathCount ?? 18) + (Math.random() > 0.94 ? 5 : Math.random() - 0.45), 8, 55));

        await analysisService.report({
          areaId: area.id,
          fishActivity,
          estimatedYield: round((latestAnalysis?.estimatedYield ?? area.fishStock * 0.004) + fishActivity / 130),
          averageWeight,
          feedingAmount,
          feedingTimes: fishActivity > 80 ? 5 : fishActivity > 62 ? 4 : 3,
          abnormalBehaviorCount: Math.round(clamp((100 - fishActivity) / 12, 0, 8)),
          deathCount,
          diseaseRisk: deathCount > 42 ? 'high' : diseaseRisk
        });
      }));
    } catch (error) {
      console.error('analysis simulator failed', error);
    }
  }, 8000);
}
