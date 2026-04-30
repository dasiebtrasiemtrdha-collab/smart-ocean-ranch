import { useMemo, useState } from 'react';
import type { Alarm, AlarmLevel } from '../../types';
import StatusBadge, { statusLabel } from '../common/StatusBadge';

interface Props {
  alarms: Alarm[];
  selectedAreaId: string;
  onSelectAlarm: (alarm: Alarm) => void;
  onHandleAlarm: (id: string) => void | Promise<void>;
}

const filters: Array<'all' | AlarmLevel> = ['all', 'emergency', 'important', 'normal'];
const filterLabels: Record<string, string> = { all: '全部', emergency: '紧急', important: '重要', normal: '一般' };

export default function AlarmTable({ alarms, selectedAreaId, onSelectAlarm, onHandleAlarm }: Props) {
  const [filter, setFilter] = useState<'all' | AlarmLevel>('all');
  const [handlingId, setHandlingId] = useState<string | null>(null);
  const rows = useMemo(() => alarms.filter((alarm) => (filter === 'all' || alarm.level === filter) && (selectedAreaId === 'all' || alarm.areaId === selectedAreaId)), [alarms, filter, selectedAreaId]);

  const handleClick = async (id: string) => {
    setHandlingId(id);
    try {
      await onHandleAlarm(id);
    } finally {
      setHandlingId(null);
    }
  };

  return (
    <div className="h-full">
      <div className="mb-2 flex items-center gap-2">
        {filters.map((item) => (
          <button key={item} onClick={() => setFilter(item)} className={`rounded border px-3 py-1 text-xs ${filter === item ? 'border-cyan-200 bg-cyan-400/25 text-white' : 'border-cyan-400/20 text-slate-300 hover:bg-cyan-400/10'}`}>
            {filterLabels[item]} ({item === 'all' ? alarms.length : alarms.filter((a) => a.level === item).length})
          </button>
        ))}
      </div>
      <div className="grid grid-cols-[150px_110px_1fr_62px_76px_70px] border-b border-cyan-400/20 px-2 pb-1 text-xs text-slate-400">
        <span>告警时间</span><span>区域</span><span>告警内容</span><span>等级</span><span>状态</span><span>操作</span>
      </div>
      <div className="no-scrollbar max-h-[150px] overflow-auto">
        {rows.map((alarm) => (
          <div key={alarm.id} onClick={() => onSelectAlarm(alarm)} className="grid cursor-pointer grid-cols-[150px_110px_1fr_62px_76px_70px] items-center border-b border-cyan-400/10 px-2 py-1.5 text-xs hover:bg-cyan-400/10">
            <span className="text-slate-300">{new Date(alarm.time).toLocaleString()}</span>
            <span>{alarm.areaName}</span>
            <span className={alarm.status === 'unhandled' ? 'text-rose-200' : 'text-cyan-100'}>{alarm.content}</span>
            <span className={alarm.level === 'emergency' ? 'text-rose-300' : alarm.level === 'important' ? 'text-orange-300' : 'text-yellow-200'}>{statusLabel(alarm.level)}</span>
            <StatusBadge value={alarm.status} />
            <button
              disabled={alarm.status === 'handled' || handlingId === alarm.id}
              className="rounded border border-cyan-400/25 px-2 py-1 text-cyan-200 hover:bg-cyan-400/15 disabled:cursor-not-allowed disabled:opacity-45"
              onClick={(event) => {
                event.stopPropagation();
                handleClick(alarm.id);
              }}
            >
              {alarm.status === 'handled' ? '已闭环' : handlingId === alarm.id ? '处理中' : '处理'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
