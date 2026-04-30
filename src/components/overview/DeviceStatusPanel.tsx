import { Camera, Droplets, Radio, SatelliteDish, ShipWheel, Waves } from 'lucide-react';
import EChart from '../charts/EChart';
import Modal from '../common/Modal';
import StatusBadge from '../common/StatusBadge';
import type { Device, DeviceType } from '../../types';
import { useMemo, useState } from 'react';

const categoryMap: Array<{ type: DeviceType; label: string; icon: typeof Camera }> = [
  { type: 'camera', label: '摄像头', icon: Camera },
  { type: 'buoy', label: '浮标', icon: Radio },
  { type: 'water_sensor', label: '水质传感器', icon: Droplets },
  { type: 'feeder', label: '投喂设备', icon: SatelliteDish },
  { type: 'oxygen', label: '增氧设备', icon: Waves },
  { type: 'usv', label: '无人艇', icon: ShipWheel }
];

export default function DeviceStatusPanel({ summary, devices }: { summary: { total: number; online: number; offline: number; alarm: number }; devices: Device[] }) {
  const [selectedType, setSelectedType] = useState<DeviceType | null>(null);
  const selected = devices.filter((device) => device.type === selectedType);
  const categoryStats = useMemo(() => categoryMap.map((item) => {
    const rows = devices.filter((device) => device.type === item.type);
    return { ...item, online: rows.filter((device) => device.status === 'online').length, total: rows.length };
  }), [devices]);

  return (
    <>
      <div className="grid grid-cols-[160px_1fr] gap-2">
        <EChart className="h-[160px]" option={{
          animationDuration: 300,
          animationDurationUpdate: 500,
          legend: { show: false },
          series: [{
            type: 'pie',
            radius: ['58%', '78%'],
            center: ['50%', '50%'],
            label: { show: true, position: 'center', formatter: `{a|设备总数}\n{b|${summary.total}}\n{c|台}`, rich: { a: { color: '#b6d9ee', fontSize: 12 }, b: { color: '#67e8f9', fontSize: 30, fontWeight: 700 }, c: { color: '#b6d9ee', fontSize: 12 } } },
            data: [
              { value: summary.online, name: '在线', itemStyle: { color: '#6ee7b7' } },
              { value: summary.offline, name: '离线', itemStyle: { color: '#94a3b8' } },
              { value: summary.alarm, name: '预警', itemStyle: { color: '#fb7185' } }
            ]
          }]
        }} />
        <div className="flex flex-col justify-center gap-3 text-sm">
          <Legend color="bg-emerald-300" label="在线" value={`${summary.online} 台`} percent={`${((summary.online / Math.max(1, summary.total)) * 100).toFixed(1)}%`} />
          <Legend color="bg-slate-400" label="离线" value={`${summary.offline} 台`} percent={`${((summary.offline / Math.max(1, summary.total)) * 100).toFixed(1)}%`} />
          <Legend color="bg-rose-400" label="预警" value={`${summary.alarm} 台`} percent={`${((summary.alarm / Math.max(1, summary.total)) * 100).toFixed(1)}%`} />
        </div>
      </div>
      <div className="mt-3 grid grid-cols-6 gap-2">
        {categoryStats.map(({ type, label, icon: Icon, online, total }) => (
          <button key={type} className="rounded border border-cyan-400/25 bg-cyan-400/5 p-2 text-center hover:bg-cyan-400/15" onClick={() => setSelectedType(type)}>
            <Icon className="mx-auto text-cyan-300" size={22} />
            <div className="mt-2 text-xs text-slate-300">{label}</div>
            <div className="mt-2 text-sm font-semibold text-cyan-200">{online}/{total}</div>
          </button>
        ))}
      </div>
      <Modal title="设备详情" open={selectedType !== null} onClose={() => setSelectedType(null)}>
        <div className="space-y-2">
          {(selected.length ? selected : devices.slice(0, 4)).map((device) => (
            <div key={device.id} className="grid grid-cols-[1fr_70px_70px_138px] items-center rounded border border-cyan-400/15 bg-cyan-400/5 p-2 text-sm">
              <span>{device.name}</span>
              <StatusBadge value={device.status} />
              <span>{device.battery}%</span>
              <span className="text-slate-300">{new Date(device.lastUpdate).toLocaleTimeString()}</span>
            </div>
          ))}
        </div>
      </Modal>
    </>
  );
}

function Legend({ color, label, value, percent }: { color: string; label: string; value: string; percent: string }) {
  return (
    <div className="grid grid-cols-[14px_1fr_64px_56px] items-center gap-2">
      <span className={`h-3 w-3 rounded-full ${color}`} />
      <span>{label}</span>
      <span className="text-cyan-100">{value}</span>
      <span className="text-slate-300">{percent}</span>
    </div>
  );
}
