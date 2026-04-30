import { areaRepository, waterQualityRepository } from '../repositories/index.js';
import { jitter, round } from '../utils/math.js';
import { waterQualityService } from '../services/waterQuality.service.js';

export function startWaterQualitySimulator() {
  return setInterval(async () => {
    try {
      const areas = await areaRepository.findMany();
      await Promise.all(areas.map(async (area) => {
        const latest = await waterQualityRepository.latest(area.id);
        const temperature = latest ? jitter(latest.temperature, 0.7, 15, 25) : round(18 + Math.random() * 4);
        const salinity = latest ? jitter(latest.salinity, 0.55, 25, 35) : round(29 + Math.random() * 5);
        const dissolvedOxygen = latest ? jitter(latest.dissolvedOxygen, 0.65, 4, 10) : round(6 + Math.random() * 2);
        const ph = latest ? jitter(latest.ph, 0.12, 6.75, 8.55) : round(7.5 + Math.random() * 0.4);
        const turbidity = latest ? jitter(latest.turbidity, 4.8, 0, 50) : round(8 + Math.random() * 12);

        await waterQualityService.report({
          areaId: area.id,
          temperature,
          salinity,
          dissolvedOxygen,
          ph,
          turbidity
        });
      }));
    } catch (error) {
      console.error('water quality simulator failed', error);
    }
  }, 3000);
}
