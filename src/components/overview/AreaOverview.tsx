import { Anchor, Boxes, Fish, MapPin, Waves } from 'lucide-react';
import type { Area } from '../../types';

interface Props {
  areas: Area[];
  selectedAreaId: string;
  onSelectArea: (id: string) => void;
}

export default function AreaOverview({ areas, selectedAreaId, onSelectArea }: Props) {
  const farmAreas = areas.filter((item) => item.id !== 'all');
  const all = areas.find((item) => item.id === 'all');
  const stats = [
    { label: '养殖区域', value: `${farmAreas.length} 个`, icon: MapPin },
    { label: '网箱数量', value: `${all?.cageCount ?? 0} 口`, icon: Boxes },
    { label: '养殖水体', value: `${all?.waterBody ?? 0} km²`, icon: Waves },
    { label: '养殖品种', value: `${all?.species.length ?? 0} 种`, icon: Fish },
    { label: '投喂点', value: `${all?.feedPoints ?? 0} 个`, icon: Anchor }
  ];

  return (
    <div className="grid grid-cols-[1fr_126px] gap-3">
      <div className="relative h-[230px] overflow-hidden rounded border border-cyan-400/25 bg-[#061f3d]">
        <svg viewBox="0 0 360 230" className="absolute inset-0 h-full w-full">
          <defs>
            <radialGradient id="seaGlow" cx="55%" cy="45%" r="70%">
              <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#06182f" stopOpacity="0.05" />
            </radialGradient>
          </defs>
          <rect width="360" height="230" fill="url(#seaGlow)" />
          <path d="M-20 36 C44 14 68 60 115 38 C157 18 190 47 232 31 C276 14 308 34 386 20" fill="none" stroke="#38bdf8" strokeOpacity="0.18" strokeWidth="2" />
          <path d="M28 206 C66 158 16 121 62 82 C105 46 137 87 119 129 C103 167 148 188 101 221 Z" fill="#0b3153" stroke="#60a5fa" strokeOpacity="0.25" />
          <path d="M226 205 C247 171 293 164 327 190 C352 210 318 235 271 230 Z" fill="#0b3153" stroke="#60a5fa" strokeOpacity="0.25" />
          {farmAreas.map((area) => <AreaMarker key={area.id} area={area} active={area.id === selectedAreaId} onClick={() => onSelectArea(area.id)} />)}
          {farmAreas.map((area, index) => (
            <line key={`line-${area.id}`} x1="180" y1="120" x2={area.location.x * 3.4} y2={area.location.y * 2.1} stroke="#67e8f9" strokeDasharray="3 5" strokeOpacity={0.18 + index * 0.02} />
          ))}
        </svg>
      </div>
      <div className="space-y-2">
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label} className="flex items-center gap-2 rounded border border-cyan-400/15 bg-cyan-400/5 px-2 py-2">
            <Icon size={16} className="text-cyan-300" />
            <div className="min-w-0 text-xs text-slate-300">
              <div>{label}</div>
              <div className="mt-0.5 text-sm font-semibold text-cyan-100">{value}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AreaMarker({ area, active, onClick }: { area: Area; active: boolean; onClick: () => void }) {
  const cx = area.location.x * 3.4;
  const cy = area.location.y * 2.1;
  const color = area.status === 'danger' ? '#fb7185' : area.status === 'warning' ? '#facc15' : '#22d3ee';
  return (
    <g className="cursor-pointer" onClick={onClick}>
      <circle cx={cx} cy={cy} r={active ? 16 : 11} fill={color} opacity="0.16" className={active ? 'animate-pulse' : ''} />
      <circle cx={cx} cy={cy} r={active ? 6 : 4} fill={color} />
      <text x={cx + 12} y={cy + 4} fill="#dff7ff" fontSize="13" fontWeight="600">{area.name}</text>
    </g>
  );
}
