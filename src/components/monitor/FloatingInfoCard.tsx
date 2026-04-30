import { X } from 'lucide-react';

interface Props {
  title: string;
  x: number;
  y: number;
  items: Array<[string, string | number]>;
  onClose?: () => void;
}

export default function FloatingInfoCard({ title, x, y, items, onClose }: Props) {
  return (
    <div className="absolute z-20 w-[172px] rounded border border-cyan-300/45 bg-[#051b33]/88 p-2 text-xs shadow-glow backdrop-blur" style={{ left: `${x}%`, top: `${y}%` }}>
      <div className="mb-1 flex items-center justify-between text-sm font-semibold text-cyan-100">
        <span>{title}</span>
        {onClose && <button onClick={onClose} className="text-slate-300 hover:text-cyan-100"><X size={14} /></button>}
      </div>
      <div className="space-y-1">
        {items.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-2">
            <span className="text-slate-300">{label}</span>
            <span className="font-medium text-cyan-100">{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
