import { useMemo, useState } from 'react';
import type { AnalysisData, Area, Device, WeatherData, WaterMetric } from '../../types';
import FloatingInfoCard from './FloatingInfoCard';
import SceneToolbar from './SceneToolbar';
import { statusLabel } from '../common/StatusBadge';

interface Props {
  areas: Area[];
  devices: Device[];
  selectedAreaId: string;
  onSelectArea: (id: string) => void;
  weather: WeatherData;
  metrics: WaterMetric[];
  analysis: AnalysisData;
  focusDeviceId?: string | null;
}

export default function OceanFarmScene({ areas, devices, selectedAreaId, onSelectArea, weather, metrics, analysis, focusDeviceId }: Props) {
  const [activeTools, setActiveTools] = useState<string[]>(['layers']);
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);
  const farmAreas = areas.filter((area) => area.id !== 'all');
  const selectedArea = areas.find((area) => area.id === selectedAreaId) ?? areas[0];
  const oxygen = metrics.find((item) => item.key === 'oxygen')?.value ?? 0;
  const ph = metrics.find((item) => item.key === 'ph')?.value ?? 0;
  const temp = metrics.find((item) => item.key === 'temp')?.value ?? 0;

  const visibleDevice = useMemo(() => {
    if (focusDeviceId) return devices.find((item) => item.id === focusDeviceId) ?? selectedDevice;
    return selectedDevice;
  }, [devices, focusDeviceId, selectedDevice]);

  const buoy = devices.find((device) => device.type === 'buoy');
  const usv = devices.find((device) => device.type === 'usv');
  const sensor = devices.find((device) => device.type === 'water_sensor' && (selectedAreaId === 'all' || device.areaId === selectedAreaId));
  const oxygenDevice = devices.find((device) => device.type === 'oxygen' && (selectedAreaId === 'all' || device.areaId === selectedAreaId));
  const feeder = devices.find((device) => device.type === 'feeder' && (selectedAreaId === 'all' || device.areaId === selectedAreaId));

  const toggleTool = (key: string) => {
    setActiveTools((prev) => prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]);
  };

  return (
    <div className="relative h-full min-h-[480px] overflow-hidden rounded-md border border-cyan-400/35 bg-[#061a32]">
      <div className="absolute left-4 right-4 top-3 z-30 flex gap-2">
        {areas.map((area) => (
          <button key={area.id} onClick={() => onSelectArea(area.id)} className={`h-9 flex-1 rounded border px-3 text-sm transition ${selectedAreaId === area.id ? 'border-cyan-200 bg-cyan-400/28 text-white shadow-glow' : 'border-cyan-400/20 bg-slate-900/35 text-slate-300 hover:bg-cyan-400/12'}`}>
            {area.name}
          </button>
        ))}
      </div>

      <div className="absolute inset-x-0 top-0 h-[48%] water-surface">
        <div className="absolute inset-x-0 bottom-2 h-5 wave-line animate-wave opacity-70" />
        <svg viewBox="0 0 900 320" className="absolute inset-0 h-full w-full">
          <path d="M0 76 C150 32 236 92 362 58 C510 20 588 72 728 48 C812 33 852 43 900 32 L900 0 L0 0 Z" fill="rgba(191,219,254,0.36)" />
          <path d="M0 275 C134 242 250 284 376 248 C500 212 612 270 740 229 C820 203 854 210 900 192" stroke="#bae6fd" strokeOpacity="0.42" strokeWidth="3" fill="none" />
          {farmAreas.map((area) => <Cage key={area.id} area={area} active={selectedAreaId === area.id} onClick={() => onSelectArea(area.id)} />)}
          <Buoy x={210} y={145} active={Boolean(buoy)} onClick={() => setSelectedDevice(buoy ?? null)} />
          <Buoy x={690} y={118} />
          <Buoy x={475} y={190} />
          <g onClick={() => setSelectedDevice(usv ?? null)} className="cursor-pointer animate-patrol">
            <path d="M705 136 L798 118 L827 142 L726 157 Z" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="2" />
            <rect x="750" y="104" width="45" height="22" rx="5" fill="#0f345a" />
            <path d="M720 158 C760 177 810 165 840 149" stroke="#93c5fd" strokeOpacity="0.52" fill="none" />
          </g>
          {activeTools.includes('track') && <path d="M162 196 C330 116 544 234 792 126" stroke="#facc15" strokeWidth="3" strokeDasharray="8 9" fill="none" opacity="0.82" />}
        </svg>
      </div>

      <div className="absolute inset-x-0 bottom-0 h-[54%] underwater">
        <DepthScale />
        <svg viewBox="0 0 900 360" className="absolute inset-0 h-full w-full">
          <path d="M0 44 C130 10 224 64 360 28 C510 -12 650 60 900 16" stroke="#bfdbfe" strokeOpacity="0.56" strokeWidth="4" fill="none" />
          <path d="M92 298 C200 252 312 322 430 268 C560 210 704 300 900 242 L900 360 L0 360 L0 318 Z" fill="rgba(3,7,18,0.42)" />
          <Sensor x={510} y={210} onClick={() => setSelectedDevice(sensor ?? null)} />
          <Sensor x={650} y={160} onClick={() => setSelectedDevice(oxygenDevice ?? null)} />
          <FishSchool x={180} y={168} />
          <FishSchool x={520} y={238} delay="1s" />
          <FishSchool x={710} y={188} delay="1.8s" />
          <path d="M275 22 L275 155 L335 188 L396 155 L396 22" stroke="#67e8f9" strokeOpacity="0.32" strokeWidth="3" fill="rgba(14,165,233,0.08)" />
          {activeTools.includes('measure') && <line x1="120" y1="70" x2="760" y2="240" stroke="#fef08a" strokeWidth="2" strokeDasharray="6 6" />}
        </svg>
      </div>

      <FloatingInfoCard title={buoy?.name ?? '气象浮标'} x={14} y={23} items={[['风速', `${weather.windSpeed} m/s`], ['风向', weather.windDirection], ['气温', `${weather.temperature} ℃`]]} />
      <FloatingInfoCard title="网箱区域" x={31} y={39} items={[['网箱数量', `${selectedArea?.cageCount ?? 0} 口`], ['养殖品种', selectedArea?.species.join('、') ?? '-'], ['存鱼量', `${(selectedArea?.fishStock ?? 0).toLocaleString()} 尾`]]} />
      <FloatingInfoCard title={feeder?.name ?? '智能投喂机'} x={59} y={44} items={[['投喂量', `${analysis.feedAmount.toLocaleString()} kg`], ['投喂次数', `${analysis.feedTimes} 次`], ['状态', feeder ? statusLabel(feeder.status) : '运行中']]} />
      <FloatingInfoCard title={sensor?.name ?? '水质传感器'} x={64} y={64} items={[['水温', `${temp} ℃`], ['溶解氧', `${oxygen} mg/L`], ['pH', ph], ['状态', oxygen < 4.8 ? '预警' : '在线']]} />
      {visibleDevice && (
        <FloatingInfoCard
          title={visibleDevice.name}
          x={Math.min(78, visibleDevice.position.x)}
          y={Math.min(72, visibleDevice.position.y)}
          onClose={() => setSelectedDevice(null)}
          items={[['编号', visibleDevice.id], ['状态', statusLabel(visibleDevice.status)], ['电量', `${visibleDevice.battery}%`], ['深度', visibleDevice.depth ? `${visibleDevice.depth} m` : '海面']]}
        />
      )}
      <SceneToolbar activeTools={activeTools} onToggle={toggleTool} />
      {activeTools.includes('alarm') && <div className="absolute right-4 top-16 z-30 rounded border border-rose-300/40 bg-rose-500/15 px-3 py-2 text-sm text-rose-200 animate-blink">告警图层已开启：实时联动待处理点位</div>}
      {activeTools.includes('mark') && <div className="absolute left-[58%] top-[31%] z-20 rounded-full border border-yellow-300 bg-yellow-300/20 px-2 py-1 text-xs text-yellow-100">临时标注点</div>}
    </div>
  );
}

function Cage({ area, active, onClick }: { area: Area; active: boolean; onClick: () => void }) {
  const x = area.location.x * 8.6;
  const y = 68 + area.location.y * 1.38;
  return (
    <g className="cursor-pointer" onClick={onClick}>
      <ellipse cx={x} cy={y} rx={active ? 54 : 42} ry={active ? 20 : 15} fill="rgba(14,165,233,0.14)" stroke={active ? '#facc15' : '#38bdf8'} strokeWidth={active ? 4 : 2} />
      <ellipse cx={x} cy={y - 4} rx={active ? 48 : 37} ry={active ? 14 : 11} fill="none" stroke="#a5f3fc" strokeOpacity="0.42" />
      <line x1={x - 40} y1={y} x2={x + 40} y2={y} stroke="#7dd3fc" strokeOpacity="0.35" />
    </g>
  );
}

function Buoy({ x, y, active, onClick }: { x: number; y: number; active?: boolean; onClick?: () => void }) {
  return (
    <g onClick={onClick} className={`cursor-pointer ${active ? 'animate-blink' : ''}`}>
      <line x1={x} y1={y - 45} x2={x} y2={y + 18} stroke="#fbbf24" strokeWidth="3" />
      <path d={`M${x - 10} ${y + 18} L${x + 10} ${y + 18} L${x + 16} ${y + 44} L${x - 16} ${y + 44} Z`} fill="#f97316" />
      <circle cx={x} cy={y - 48} r="5" fill="#fef08a" />
    </g>
  );
}

function Sensor({ x, y, onClick }: { x: number; y: number; onClick: () => void }) {
  return (
    <g onClick={onClick} className="cursor-pointer">
      <line x1={x} y1="0" x2={x} y2={y + 36} stroke="#67e8f9" strokeOpacity="0.35" />
      <rect x={x - 8} y={y} width="16" height="46" rx="7" fill="#0ea5e9" stroke="#bae6fd" />
      <circle cx={x} cy={y + 22} r="42" fill="none" stroke="#38bdf8" strokeOpacity="0.2" />
      <circle cx={x} cy={y + 22} r="62" fill="none" stroke="#38bdf8" strokeOpacity="0.12" />
    </g>
  );
}

function FishSchool({ x, y, delay = '0s' }: { x: number; y: number; delay?: string }) {
  return (
    <g className="animate-swim" style={{ animationDelay: delay }}>
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d={`M${x + i * 18} ${y + Math.sin(i) * 18} c12 -7 22 -7 34 0 c-12 7 -22 7 -34 0 M${x + i * 18 + 31} ${y + Math.sin(i) * 18} l10 -7 l0 14 z`} fill="#c7d2fe" opacity="0.65" />
      ))}
    </g>
  );
}

function DepthScale() {
  return (
    <div className="absolute left-2 top-4 z-10 space-y-7 text-xs text-cyan-100/70">
      {['0m', '10m', '20m', '30m', '40m'].map((item) => (
        <div key={item} className="flex items-center gap-1"><span className="h-px w-4 bg-cyan-300/50" />{item}</div>
      ))}
    </div>
  );
}
