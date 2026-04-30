import { useMemo, useState } from 'react';
import type { PatrolTask, TaskStatus } from '../../types';
import Modal from '../common/Modal';
import StatusBadge, { statusLabel } from '../common/StatusBadge';

const tabs: TaskStatus[] = ['pending', 'running', 'completed'];
const nextStatus: Record<TaskStatus, TaskStatus> = { pending: 'running', running: 'completed', completed: 'pending' };

export default function PatrolTaskPanel({ tasks, onUpdateStatus }: { tasks: PatrolTask[]; onUpdateStatus: (id: string, status: TaskStatus) => void | Promise<void> }) {
  const [tab, setTab] = useState<TaskStatus>('pending');
  const [selected, setSelected] = useState<PatrolTask | null>(null);
  const rows = useMemo(() => tasks.filter((task) => task.status === tab), [tasks, tab]);
  return (
    <>
      <div className="mb-2 flex gap-2">
        {tabs.map((item) => (
          <button key={item} onClick={() => setTab(item)} className={`rounded border px-3 py-1 text-xs ${tab === item ? 'border-cyan-200 bg-cyan-400/25 text-white' : 'border-cyan-400/20 text-slate-300'}`}>{statusLabel(item)} ({tasks.filter((t) => t.status === item).length})</button>
        ))}
      </div>
      <div className="grid grid-cols-[78px_92px_1fr_76px_70px_54px] border-b border-cyan-400/20 px-2 pb-1 text-xs text-slate-400">
        <span>任务名称</span><span>区域</span><span>巡检内容</span><span>计划时间</span><span>状态</span><span>执行人</span>
      </div>
      <div className="max-h-[132px] overflow-auto no-scrollbar">
        {rows.map((task) => (
          <div key={task.id} onClick={() => setSelected(task)} className="grid cursor-pointer grid-cols-[78px_92px_1fr_76px_70px_54px] items-center border-b border-cyan-400/10 px-2 py-2 text-xs hover:bg-cyan-400/10">
            <span>{task.name}</span><span>{task.areaName}</span><span>{task.content}</span><span>{task.planTime}</span><StatusBadge value={task.status} /><span>{task.assignee}</span>
          </div>
        ))}
      </div>
      <Modal title="巡检任务详情" open={selected !== null} onClose={() => setSelected(null)}>
        {selected && <div className="space-y-3 text-sm">
          {Object.entries({ 任务名称: selected.name, 区域: selected.areaName, 巡检内容: selected.content, 计划时间: selected.planTime, 状态: statusLabel(selected.status), 执行人: selected.assignee }).map(([k, v]) => (
            <div key={k} className="flex justify-between rounded border border-cyan-400/15 bg-cyan-400/5 p-2"><span className="text-slate-300">{k}</span><span>{v}</span></div>
          ))}
          <button className="rounded border border-cyan-400/25 px-3 py-2 text-cyan-100 hover:bg-cyan-400/15" onClick={() => onUpdateStatus(selected.id, nextStatus[selected.status])}>
            切换为{statusLabel(nextStatus[selected.status])}
          </button>
        </div>}
      </Modal>
    </>
  );
}
