import type { AlarmStatus, DeviceStatus, QualityStatus, TaskStatus } from '../../types';

const styles: Record<string, string> = {
  online: 'bg-emerald-400/15 text-emerald-300 border-emerald-300/40',
  offline: 'bg-slate-400/15 text-slate-300 border-slate-300/30',
  warning: 'bg-amber-400/15 text-amber-300 border-amber-300/40',
  normal: 'bg-emerald-400/15 text-emerald-300 border-emerald-300/40',
  danger: 'bg-rose-500/20 text-rose-300 border-rose-300/40 animate-blink',
  emergency: 'bg-rose-500/20 text-rose-300 border-rose-300/40 animate-blink',
  important: 'bg-orange-400/15 text-orange-300 border-orange-300/40',
  unhandled: 'bg-rose-500/20 text-rose-300 border-rose-300/40 animate-blink',
  processing: 'bg-amber-400/15 text-amber-300 border-amber-300/40',
  handled: 'bg-emerald-400/15 text-emerald-300 border-emerald-300/40',
  pending: 'bg-sky-400/15 text-sky-300 border-sky-300/40',
  running: 'bg-amber-400/15 text-amber-300 border-amber-300/40',
  completed: 'bg-emerald-400/15 text-emerald-300 border-emerald-300/40'
};

const labels: Record<string, string> = {
  online: '在线',
  offline: '离线',
  warning: '预警',
  normal: '正常',
  danger: '异常',
  emergency: '紧急',
  important: '重要',
  unhandled: '未处理',
  processing: '处理中',
  handled: '已处理',
  pending: '待执行',
  running: '进行中',
  completed: '已完成',
  low: '低',
  medium: '中',
  high: '高'
};

export function statusLabel(value: string) {
  return labels[value] ?? value;
}

export default function StatusBadge({ value }: { value: DeviceStatus | QualityStatus | AlarmStatus | TaskStatus | string }) {
  return <span className={`rounded border px-2 py-0.5 text-xs ${styles[value] ?? styles.online}`}>{statusLabel(value)}</span>;
}
