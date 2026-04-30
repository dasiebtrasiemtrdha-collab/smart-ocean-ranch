import { Activity, Fish, ShieldCheck, Skull, Target } from 'lucide-react';
import type { AnalysisData } from '../../types';
import EChart from '../charts/EChart';
import { statusLabel } from '../common/StatusBadge';

export default function AnalysisPanel({ analysis }: { analysis: AnalysisData }) {
  const cards = [
    { label: '今日投喂建议', value: `${analysis.feedAmount.toLocaleString()} kg`, sub: `投喂次数 ${analysis.feedTimes} 次`, icon: Target, tone: 'text-emerald-300' },
    { label: '异常检测', value: `异常行为 ${analysis.abnormalBehaviors} 起`, sub: 'AI巡检识别', icon: Activity, tone: 'text-yellow-300' },
    { label: '死亡预警', value: `今日死亡 ${analysis.dailyDeaths} 尾`, sub: analysis.dailyDeaths > 40 ? '高于预警阈值' : '低于阈值', icon: Skull, tone: 'text-rose-300' },
    { label: '疾病风险', value: `风险等级 ${statusLabel(analysis.diseaseRisk)}`, sub: '综合风险模型', icon: ShieldCheck, tone: analysis.diseaseRisk === 'high' ? 'text-rose-300' : 'text-emerald-300' }
  ];
  return (
    <div className="grid grid-cols-[1fr_188px] gap-2">
      <div>
        <div className="mb-1 flex items-center gap-2 text-xs text-slate-300"><Fish size={14} className="text-cyan-300" />鱼类生长趋势（平均体重，g/尾）</div>
        <EChart className="h-[154px]" option={{
          animationDuration: 300,
          animationDurationUpdate: 800,
          grid: { left: 28, right: 8, top: 16, bottom: 20 },
          xAxis: { type: 'category', data: analysis.growthTrend.map((_, index) => `D-${analysis.growthTrend.length - index - 1}`), axisLabel: { color: '#93a4b8', fontSize: 10, interval: 1 }, axisLine: { lineStyle: { color: '#155e75' } } },
          yAxis: { type: 'value', axisLabel: { color: '#93a4b8', fontSize: 10 }, splitLine: { lineStyle: { color: 'rgba(56,189,248,0.12)' } } },
          series: [{ type: 'line', smooth: true, symbol: 'circle', data: analysis.growthTrend, lineStyle: { color: '#6ee7b7', width: 3 }, areaStyle: { color: 'rgba(16,185,129,0.18)' } }]
        }} />
      </div>
      <div className="space-y-2">
        {cards.map(({ label, value, sub, icon: Icon, tone }) => (
          <div key={label} className="rounded border border-cyan-400/15 bg-cyan-400/5 p-2 text-xs">
            <div className="flex items-center gap-2"><Icon size={16} className={tone} /><span>{label}</span></div>
            <div className="mt-1 font-semibold text-cyan-100">{value}</div>
            <div className="text-slate-400">{sub}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
