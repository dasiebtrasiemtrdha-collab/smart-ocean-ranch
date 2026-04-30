import { Bell, CloudSun, Maximize2 } from 'lucide-react';
import type dayjs from 'dayjs';
import { NavLink } from 'react-router-dom';
import njuLogo from '../../assets/nanjing-university-logo.png';

const navItems = [
  ['/', '驾驶舱首页'],
  ['/areas', '养殖区管理'],
  ['/devices', '设备管理'],
  ['/alarms', '告警中心'],
  ['/patrols', '巡检任务'],
  ['/videos', '视频中心'],
  ['/analysis', '数据分析'],
  ['/settings', '系统设置']
];

export default function HeaderBar({ currentTime }: { currentTime: dayjs.Dayjs }) {
  return (
    <header className="relative z-40 h-[82px] px-4 pt-3">
      <div className="flex h-12 items-center justify-between">
        <div className="flex w-[360px] items-center gap-3">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded border border-cyan-300/35 bg-white/95 p-1.5 shadow-glow">
            <img src={njuLogo} alt="南京大学" className="h-full w-full object-contain" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-sm font-semibold text-cyan-50">
              <span>开发管理员 刘帅</span>
              <span className="h-1 w-1 rounded-full bg-cyan-300" />
              <span className="text-xs font-normal text-slate-300">南京大学</span>
            </div>
            <div className="mt-1 truncate text-[11px] leading-none text-cyan-100/85">
              南京大学天空地一体智能信息网络研究所
            </div>
          </div>
        </div>

        <div className="absolute left-1/2 top-1 -translate-x-1/2 text-center">
          <div className="relative px-20 py-3">
            <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-cyan-300 to-transparent shadow-glow" />
            <h1 className="text-3xl font-bold tracking-[0.32em] text-cyan-50 drop-shadow-[0_0_14px_rgba(34,211,238,0.55)]">智慧海洋牧场养殖监测系统</h1>
          </div>
        </div>

        <div className="flex w-[360px] items-center justify-end gap-4 text-slate-300">
          <div className="hidden items-center gap-2 text-sm xl:flex">
            <CloudSun size={20} className="text-yellow-200" />
            <span>多云</span><span>26℃</span><span>|</span><span>东南风 3级</span>
          </div>
          <span>{currentTime.format('YYYY-MM-DD')}</span>
          <span className="font-mono text-xl text-white">{currentTime.format('HH:mm:ss')}</span>
          <Bell size={20} />
          <button onClick={() => document.documentElement.requestFullscreen?.()} title="全屏"><Maximize2 size={20} /></button>
        </div>
      </div>
      <nav className="mt-2 flex justify-center gap-2">
        {navItems.map(([to, label]) => (
          <NavLink key={to} to={to} className={({ isActive }) => `rounded border px-3 py-1 text-xs ${isActive ? 'border-cyan-200 bg-cyan-400/24 text-white' : 'border-cyan-400/20 bg-slate-950/24 text-slate-300 hover:bg-cyan-400/10'}`}>
            {label}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}
