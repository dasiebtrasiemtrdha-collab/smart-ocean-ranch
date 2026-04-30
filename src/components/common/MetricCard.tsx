import type { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  unit?: string;
  sub: string;
  tone?: 'cyan' | 'orange' | 'green' | 'yellow';
  icon: LucideIcon;
}

const toneMap = {
  cyan: 'from-cyan-500/25 text-cyan-200 border-cyan-300/40',
  orange: 'from-orange-500/25 text-orange-200 border-orange-300/40',
  green: 'from-emerald-500/25 text-emerald-200 border-emerald-300/40',
  yellow: 'from-yellow-500/25 text-yellow-200 border-yellow-300/40'
};

export default function MetricCard({ title, value, unit, sub, icon: Icon, tone = 'cyan' }: MetricCardProps) {
  return (
    <div className={`tech-panel animate-pulseSoft rounded-md border bg-gradient-to-br ${toneMap[tone]} p-3`}>
      <div className="flex items-center gap-3">
        <div className="grid h-12 w-12 place-items-center rounded-full bg-cyan-400/10 shadow-glow">
          <Icon size={25} />
        </div>
        <div className="min-w-0">
          <div className="text-xs text-slate-300">{title}</div>
          <div className="mt-1 flex items-baseline gap-1">
            <span className="text-3xl font-bold leading-none text-cyan-100">{value}</span>
            {unit && <span className="text-sm text-slate-300">{unit}</span>}
          </div>
          <div className="mt-1 text-xs text-emerald-300">{sub}</div>
        </div>
      </div>
    </div>
  );
}
