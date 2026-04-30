import { Camera } from 'lucide-react';
import { useState } from 'react';
import type { VideoFeed } from '../../types';
import Modal from '../common/Modal';
import StatusBadge from '../common/StatusBadge';

export default function VideoMonitor({ videos }: { videos: VideoFeed[] }) {
  const [selected, setSelected] = useState<VideoFeed | null>(null);
  const visible = videos.slice(0, 3);
  return (
    <>
      <div className="grid grid-cols-3 gap-2">
        {visible.map((video, index) => (
          <button key={video.id} className="group overflow-hidden rounded border border-cyan-400/25 bg-sky-400/5 text-left" onClick={() => setSelected(video)}>
            <VideoMock index={index} />
            <div className="flex items-center justify-between px-2 py-1 text-xs">
              <span className="truncate">{video.name}</span>
              <span className={`h-2 w-2 rounded-full ${video.status === 'online' ? 'bg-emerald-300 shadow-glow' : 'bg-slate-400'}`} />
            </div>
          </button>
        ))}
      </div>
      <Modal title={selected ? selected.name : '视频监控'} open={selected !== null} onClose={() => setSelected(null)} wide>
        <div className="grid grid-cols-[1fr_240px] gap-4">
          <VideoMock index={2} large />
          <div className="space-y-3 text-sm">
            <div className="rounded border border-cyan-400/20 bg-cyan-400/5 p-3"><Camera className="mb-2 text-cyan-300" />实时模拟视频流</div>
            <div className="flex justify-between"><span>在线状态</span><StatusBadge value={selected?.status ?? 'online'} /></div>
            <div className="flex justify-between"><span>视频类型</span><span>{selected?.type}</span></div>
            <div className="flex justify-between"><span>设备编号</span><span>{selected?.deviceId}</span></div>
            <div className="flex justify-between"><span>水深</span><span>{selected?.depth ? `${selected.depth} m` : '海面'}</span></div>
            <div className="flex justify-between"><span>AI识别</span><span className="text-emerald-300">鱼群活动正常</span></div>
          </div>
        </div>
      </Modal>
    </>
  );
}

function VideoMock({ index, large }: { index: number; large?: boolean }) {
  return (
    <div className={`relative overflow-hidden bg-gradient-to-br ${index === 1 ? 'from-sky-300/50 via-sky-700 to-slate-900' : 'from-cyan-600 via-blue-950 to-slate-950'} ${large ? 'h-[420px]' : 'h-[96px]'}`}>
      <div className="absolute inset-x-0 top-1/3 h-7 wave-line animate-wave opacity-50" />
      <svg viewBox="0 0 260 120" className="absolute inset-0 h-full w-full">
        {Array.from({ length: large ? 24 : 8 }, (_, i) => (
          <path key={i} className="animate-swim" style={{ animationDelay: `${i * 0.18}s` }} d={`M${20 + i * 22} ${28 + (i % 4) * 18} c8 -4 16 -4 24 0 c-8 4 -16 4 -24 0 M${43 + i * 22} ${28 + (i % 4) * 18} l7 -5 l0 10 z`} fill="#e0f2fe" opacity="0.58" />
        ))}
      </svg>
      <div className="absolute left-2 top-2 rounded bg-black/35 px-2 py-0.5 text-[11px] text-cyan-100">LIVE</div>
    </div>
  );
}
