import { AlertTriangle, Layers, Link, MapPinned, Ruler, Satellite, Settings } from 'lucide-react';

const tools = [
  { key: 'layers', label: '图层', icon: Layers },
  { key: 'measure', label: '测量', icon: Ruler },
  { key: 'mark', label: '标注', icon: MapPinned },
  { key: 'alarm', label: '告警', icon: AlertTriangle },
  { key: 'track', label: '轨迹', icon: Link },
  { key: 'setting', label: '设置', icon: Settings }
];

export default function SceneToolbar({ activeTools, onToggle }: { activeTools: string[]; onToggle: (key: string) => void }) {
  return (
    <div className="absolute bottom-4 left-1/2 z-30 flex -translate-x-1/2 overflow-hidden rounded border border-cyan-400/35 bg-[#061b35]/86 shadow-glow backdrop-blur">
      {tools.map(({ key, label, icon: Icon }) => (
        <button key={key} title={label} onClick={() => onToggle(key)} className={`flex h-11 w-[82px] items-center justify-center gap-2 border-r border-cyan-400/15 text-sm last:border-r-0 ${activeTools.includes(key) ? 'bg-cyan-400/22 text-cyan-100' : 'text-slate-300 hover:bg-cyan-400/10'}`}>
          {key === 'track' ? <Satellite size={18} /> : <Icon size={18} />}
          <span>{label}</span>
        </button>
      ))}
    </div>
  );
}
