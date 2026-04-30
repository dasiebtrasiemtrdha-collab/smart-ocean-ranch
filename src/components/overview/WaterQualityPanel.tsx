import { Droplet, FlaskConical, Thermometer, Waves } from 'lucide-react';
import EChart from '../charts/EChart';
import StatusBadge from '../common/StatusBadge';
import type { WaterMetric } from '../../types';

const icons = [Thermometer, Droplet, Waves, FlaskConical, Droplet];

export default function WaterQualityPanel({ metrics }: { metrics: WaterMetric[] }) {
  if (!metrics.length) {
    return <div className="grid h-full place-items-center text-sm text-slate-400">等待水质数据接入...</div>;
  }

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-[86px_72px_1fr_54px] px-2 text-xs text-slate-400">
        <span>指标</span>
        <span>当前值</span>
        <span>24小时趋势</span>
        <span className="text-right">状态</span>
      </div>
      {metrics.map((metric, index) => {
        const Icon = icons[index] ?? Droplet;
        return (
          <div key={metric.key} className="grid h-[42px] grid-cols-[86px_72px_1fr_54px] items-center rounded border border-cyan-400/10 bg-sky-400/5 px-2">
            <div className="flex items-center gap-2 text-xs text-slate-200">
              <Icon size={16} className="text-cyan-300" />
              <span>{metric.label}</span>
            </div>
            <div>
              <span className="text-lg font-semibold text-cyan-200">{metric.value}</span>
              <span className="ml-1 text-[10px] text-slate-400">{metric.unit}</span>
            </div>
            <EChart className="h-[34px]" option={{
              animation: false,
              grid: { left: 2, right: 2, top: 5, bottom: 3 },
              xAxis: { type: 'category', show: false, data: metric.history.map((_, i) => i) },
              yAxis: { type: 'value', show: false, min: metric.min, max: metric.max },
              series: [{ type: 'line', data: metric.history, smooth: true, symbol: 'none', lineStyle: { color: '#5eead4', width: 2 }, areaStyle: { color: 'rgba(94,234,212,0.16)' } }]
            }} />
            <div className="text-right"><StatusBadge value={metric.status} /></div>
          </div>
        );
      })}
    </div>
  );
}
