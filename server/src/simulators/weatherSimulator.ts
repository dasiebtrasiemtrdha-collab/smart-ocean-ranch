import { weatherRepository } from '../repositories/index.js';
import { jitter, pick, round } from '../utils/math.js';
import { weatherService } from '../services/weather.service.js';

export function startWeatherSimulator() {
  return setInterval(async () => {
    try {
      const latest = await weatherRepository.latest();
      await weatherService.report({
        weather: pick(['多云', '晴', '阴', '小雨']),
        temperature: latest ? jitter(latest.temperature, 0.8, 18, 29) : round(24 + Math.random() * 3),
        humidity: latest ? jitter(latest.humidity, 4, 55, 95, 1) : round(72 + Math.random() * 12, 1),
        windSpeed: latest ? jitter(latest.windSpeed, 1.4, 0.5, 12) : round(2 + Math.random() * 4),
        windDirection: pick(['东南风', '东风', '南风', '东北风', '西南风']),
        waveHeight: latest ? jitter(latest.waveHeight, 0.28, 0.2, 1.8) : round(0.5 + Math.random() * 0.4),
        tideLevel: latest ? jitter(latest.tideLevel, 0.12, 0.7, 2.2) : round(1.2 + Math.random() * 0.4),
        currentDirection: latest ? jitter(latest.currentDirection, 18, 0, 360, 0) : round(90 + Math.random() * 120, 0),
        currentSpeed: latest ? jitter(latest.currentSpeed, 0.12, 0.05, 1.2) : round(0.35 + Math.random() * 0.2),
        visibility: latest ? jitter(latest.visibility, 0.9, 3, 20) : round(11 + Math.random() * 3)
      });
    } catch (error) {
      console.error('weather simulator failed', error);
    }
  }, 10000);
}
