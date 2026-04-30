import { startAnalysisSimulator } from './analysisSimulator.js';
import { startDeviceSimulator } from './deviceSimulator.js';
import { startWaterQualitySimulator } from './waterQualitySimulator.js';
import { startWeatherSimulator } from './weatherSimulator.js';

let started = false;

export function startSimulators() {
  if (started) return;
  started = true;
  startWaterQualitySimulator();
  startDeviceSimulator();
  startWeatherSimulator();
  startAnalysisSimulator();
  console.log('Simulators started: water-quality/device/weather/analysis.');
}
