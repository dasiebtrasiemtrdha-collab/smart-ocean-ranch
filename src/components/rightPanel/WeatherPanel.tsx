import { CloudSun, Compass, Eye, Navigation, Waves, Wind } from 'lucide-react';
import type { WeatherData } from '../../types';

export default function WeatherPanel({ weather }: { weather: WeatherData }) {
  const items = [
    { label: '风速', value: `${weather.windSpeed} m/s`, icon: Wind },
    { label: '浪高', value: `${weather.waveHeight} m`, icon: Waves },
    { label: '潮位', value: `${weather.tideLevel} m`, icon: Navigation },
    { label: '风向', value: weather.windDirection, icon: Compass },
    { label: '流向', value: `${weather.currentDirection}°`, icon: Waves },
    { label: '流速', value: `${weather.currentSpeed} m/s`, icon: Navigation },
    { label: '能见度', value: `${weather.visibility} km`, icon: Eye }
  ];
  return (
    <div>
      <div className="grid grid-cols-[112px_1fr] gap-2">
        <div className="flex items-center gap-2 rounded border border-cyan-400/15 bg-cyan-400/5 p-3">
          <CloudSun size={38} className="text-yellow-100" />
          <div><div>{weather.weather}</div><div className="text-xl text-cyan-100">{weather.temperature}℃</div></div>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {items.slice(0, 6).map(({ label, value, icon: Icon }) => (
            <div key={label} className="rounded border border-cyan-400/15 bg-cyan-400/5 p-2 text-xs">
              <Icon size={18} className="mb-1 text-cyan-300" />
              <span className="text-slate-400">{label}</span>
              <div className="text-sm text-cyan-100">{value}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-2 grid grid-cols-4 gap-2 rounded border border-cyan-400/15 bg-sky-400/5 p-2 text-center text-xs">
        {weather.forecast.map((item) => <div key={item.time}><div className="text-slate-400">{item.time}</div><div className="mt-1 text-cyan-100">{item.weather} {item.temp}℃</div></div>)}
      </div>
    </div>
  );
}
