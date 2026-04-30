import { AlertTriangle, Cpu, Fish, TrendingUp } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Alarm } from '../../types';
import { useRealtimeData } from '../../hooks/useRealtimeData';
import AlarmTable from '../alerts/AlarmTable';
import MetricCard from '../common/MetricCard';
import Panel from './Panel';
import AreaOverview from '../overview/AreaOverview';
import DeviceStatusPanel from '../overview/DeviceStatusPanel';
import WaterQualityPanel from '../overview/WaterQualityPanel';
import OceanFarmScene from '../monitor/OceanFarmScene';
import AnalysisPanel from '../rightPanel/AnalysisPanel';
import PatrolTaskPanel from '../rightPanel/PatrolTaskPanel';
import VideoMonitor from '../rightPanel/VideoMonitor';
import WeatherPanel from '../rightPanel/WeatherPanel';

export default function DashboardLayout() {
  const [selectedAreaId, setSelectedAreaId] = useState('all');
  const [focusDeviceId, setFocusDeviceId] = useState<string | null>(null);
  const realtime = useRealtimeData();
  const metrics = realtime.waterQuality[selectedAreaId] ?? realtime.waterQuality.all ?? [];
  const activeAlarms = realtime.alarms.filter((alarm) => alarm.status !== 'handled');

  const metricCards = useMemo(() => [
    {
      title: '在线设备',
      value: realtime.summary.onlineDeviceCount || realtime.deviceSummary.online,
      unit: '台',
      sub: `在线率 ${realtime.summary.onlineRate || ((realtime.deviceSummary.online / Math.max(1, realtime.deviceSummary.total)) * 100).toFixed(1)}%`,
      icon: Cpu,
      tone: 'cyan' as const
    },
    {
      title: '今日告警',
      value: realtime.summary.todayAlarmCount || activeAlarms.length,
      unit: '起',
      sub: `较昨日 ${realtime.summary.alarmIncrease >= 0 ? '+' : ''}${realtime.summary.alarmIncrease}`,
      icon: AlertTriangle,
      tone: 'orange' as const
    },
    {
      title: '鱼群活跃度',
      value: realtime.summary.fishActivity || realtime.analysis.activityScore,
      unit: '分',
      sub: '实时分析模型',
      icon: Fish,
      tone: 'green' as const
    },
    {
      title: '养殖产量预估',
      value: Math.round(realtime.summary.estimatedYield || realtime.analysis.yieldEstimate).toLocaleString(),
      unit: '吨',
      sub: `较昨日 +${realtime.summary.yieldIncrease || 0}%`,
      icon: TrendingUp,
      tone: 'yellow' as const
    }
  ], [realtime.deviceSummary, realtime.summary, realtime.analysis, activeAlarms.length]);

  const selectAlarm = (alarm: Alarm) => {
    setSelectedAreaId(alarm.areaId);
    setFocusDeviceId(alarm.deviceId ?? null);
  };

  return (
    <main className="grid h-[calc(100vh-86px)] min-h-[690px] grid-cols-[24%_50%_26%] gap-3 px-4 pb-4">
      {(realtime.loading || realtime.error) && (
        <div className="pointer-events-none fixed right-5 top-[92px] z-50 rounded border border-cyan-400/30 bg-slate-950/80 px-3 py-2 text-xs text-cyan-100 shadow-glow">
          {realtime.loading ? '正在连接后端数据...' : `后端提示：${realtime.error}`}
        </div>
      )}
      <section className="flex min-h-0 flex-col gap-3">
        <Panel title="养殖区域总览" className="h-[31%] min-h-[282px]">
          <AreaOverview areas={realtime.areas} selectedAreaId={selectedAreaId} onSelectArea={setSelectedAreaId} />
        </Panel>
        <Panel
          title="水质监测"
          action={<span className="rounded border border-cyan-400/20 px-2 py-1 text-xs text-slate-300">{selectedAreaId === 'all' ? '全局视图' : '当前区域'}</span>}
          className="h-[29%] min-h-[262px]"
        >
          <WaterQualityPanel metrics={metrics} />
        </Panel>
        <Panel title="设备状态" className="min-h-0 flex-1">
          <DeviceStatusPanel summary={realtime.deviceSummary} devices={realtime.devices} />
        </Panel>
      </section>

      <section className="flex min-h-0 flex-col gap-3">
        <div className="grid grid-cols-4 gap-3">
          {metricCards.map((card) => <MetricCard key={card.title} {...card} />)}
        </div>
        <div className="min-h-[480px] flex-1">
          <OceanFarmScene
            areas={realtime.areas}
            devices={realtime.devices}
            selectedAreaId={selectedAreaId}
            onSelectArea={(id) => {
              setSelectedAreaId(id);
              setFocusDeviceId(null);
            }}
            weather={realtime.weather}
            metrics={metrics}
            analysis={realtime.analysis}
            focusDeviceId={focusDeviceId}
          />
        </div>
        <Panel title="告警信息" className="h-[220px]">
          <AlarmTable alarms={realtime.alarms} selectedAreaId={selectedAreaId} onSelectAlarm={selectAlarm} onHandleAlarm={realtime.handleAlarm} />
        </Panel>
      </section>

      <section className="flex min-h-0 flex-col gap-3">
        <Panel title="视频监控" className="h-[21%] min-h-[170px]"><VideoMonitor videos={realtime.videos} /></Panel>
        <Panel title="环境与气象" className="h-[25%] min-h-[210px]"><WeatherPanel weather={realtime.weather} /></Panel>
        <Panel title="智能分析" className="h-[27%] min-h-[230px]"><AnalysisPanel analysis={realtime.analysis} /></Panel>
        <Panel title="巡检任务" className="min-h-0 flex-1"><PatrolTaskPanel tasks={realtime.patrolTasks} onUpdateStatus={realtime.updatePatrolStatus} /></Panel>
      </section>
    </main>
  );
}
