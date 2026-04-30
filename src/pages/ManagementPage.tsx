import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, RefreshCcw, Trash2 } from 'lucide-react';
import Panel from '../components/layout/Panel';
import Modal from '../components/common/Modal';
import StatusBadge, { statusLabel } from '../components/common/StatusBadge';
import EChart from '../components/charts/EChart';
import { api, API_BASE_URL } from '../services/api';
import { socket, SOCKET_URL } from '../services/socket';
import type { TaskStatus } from '../types';

type Kind = 'areas' | 'devices' | 'alarms' | 'patrols' | 'videos' | 'analysis' | 'settings';
type Row = Record<string, any>;
type Field = { name: string; label: string; type?: 'text' | 'number' | 'select' | 'datetime-local'; options?: Array<{ label: string; value: string }>; required?: boolean };

const areaOptions = [
  { label: '正常', value: 'normal' },
  { label: '预警', value: 'warning' },
  { label: '异常', value: 'danger' }
];
const deviceStatusOptions = [
  { label: '在线', value: 'online' },
  { label: '预警', value: 'warning' },
  { label: '离线', value: 'offline' }
];
const deviceTypeOptions = [
  { label: '摄像头', value: 'camera' },
  { label: '浮标', value: 'buoy' },
  { label: '水质传感器', value: 'water_sensor' },
  { label: '投喂机', value: 'feeder' },
  { label: '增氧设备', value: 'oxygen' },
  { label: '无人艇', value: 'usv' }
];
const alarmLevelOptions = [
  { label: '紧急', value: 'emergency' },
  { label: '重要', value: 'important' },
  { label: '一般', value: 'normal' }
];
const alarmStatusOptions = [
  { label: '未处理', value: 'unhandled' },
  { label: '处理中', value: 'processing' },
  { label: '已处理', value: 'handled' }
];
const patrolStatusOptions = [
  { label: '待执行', value: 'pending' },
  { label: '进行中', value: 'running' },
  { label: '已完成', value: 'completed' }
];

const titles: Record<Kind, string> = {
  areas: '养殖区管理',
  devices: '设备管理',
  alarms: '告警中心',
  patrols: '巡检任务',
  videos: '视频中心',
  analysis: '数据分析',
  settings: '系统设置'
};

const columns: Record<Kind, Array<{ key: string; label: string; status?: boolean }>> = {
  areas: [
    { key: 'name', label: '区域名称' },
    { key: 'type', label: '类型' },
    { key: 'cageCount', label: '网箱数' },
    { key: 'fishStock', label: '存量' },
    { key: 'status', label: '状态', status: true }
  ],
  devices: [
    { key: 'id', label: '编号' },
    { key: 'name', label: '设备名称' },
    { key: 'type', label: '类型' },
    { key: 'area.name', label: '区域' },
    { key: 'status', label: '状态', status: true },
    { key: 'battery', label: '电量' }
  ],
  alarms: [
    { key: 'time', label: '时间' },
    { key: 'areaName', label: '区域' },
    { key: 'content', label: '内容' },
    { key: 'level', label: '等级', status: true },
    { key: 'status', label: '状态', status: true }
  ],
  patrols: [
    { key: 'name', label: '任务' },
    { key: 'area.name', label: '区域' },
    { key: 'content', label: '内容' },
    { key: 'plannedTime', label: '计划时间' },
    { key: 'status', label: '状态', status: true },
    { key: 'executor', label: '执行人' }
  ],
  videos: [
    { key: 'id', label: '编号' },
    { key: 'name', label: '视频源' },
    { key: 'area.name', label: '区域' },
    { key: 'deviceId', label: '设备' },
    { key: 'status', label: '状态', status: true },
    { key: 'type', label: '类型' }
  ],
  analysis: [
    { key: 'recordedAt', label: '时间' },
    { key: 'area.name', label: '区域' },
    { key: 'fishActivity', label: '活跃度' },
    { key: 'estimatedYield', label: '产量预估' },
    { key: 'averageWeight', label: '均重' },
    { key: 'diseaseRisk', label: '风险', status: true }
  ],
  settings: []
};

const fields: Partial<Record<Kind, Field[]>> = {
  areas: [
    { name: 'name', label: '区域名称', required: true },
    { name: 'type', label: '养殖类型', required: true },
    { name: 'cageCount', label: '网箱数量', type: 'number', required: true },
    { name: 'species', label: '养殖品种（逗号分隔）', required: true },
    { name: 'fishStock', label: '存鱼量', type: 'number', required: true },
    { name: 'location', label: '地图坐标 x,y', required: true },
    { name: 'waterBody', label: '水体面积 km²', type: 'number' },
    { name: 'feedPoints', label: '投喂点', type: 'number' },
    { name: 'status', label: '状态', type: 'select', options: areaOptions }
  ],
  devices: [
    { name: 'id', label: '设备编号', required: true },
    { name: 'name', label: '设备名称', required: true },
    { name: 'type', label: '设备类型', type: 'select', options: deviceTypeOptions, required: true },
    { name: 'areaId', label: '所属区域ID', required: true },
    { name: 'status', label: '状态', type: 'select', options: deviceStatusOptions },
    { name: 'battery', label: '电量', type: 'number', required: true },
    { name: 'depth', label: '深度', type: 'number' },
    { name: 'latitude', label: '纬度', type: 'number', required: true },
    { name: 'longitude', label: '经度', type: 'number', required: true }
  ],
  patrols: [
    { name: 'name', label: '任务名称', required: true },
    { name: 'areaId', label: '所属区域ID', required: true },
    { name: 'content', label: '巡检内容', required: true },
    { name: 'plannedTime', label: '计划时间', type: 'datetime-local', required: true },
    { name: 'status', label: '状态', type: 'select', options: patrolStatusOptions },
    { name: 'executor', label: '执行人', required: true },
    { name: 'description', label: '说明' }
  ],
  videos: [
    { name: 'name', label: '视频源名称', required: true },
    { name: 'streamUrl', label: '流地址', required: true },
    { name: 'status', label: '状态', type: 'select', options: deviceStatusOptions },
    { name: 'type', label: '类型' }
  ]
};

function valueAt(row: Row, key: string) {
  return key.split('.').reduce<any>((acc, part) => acc?.[part], row);
}

function displayValue(value: unknown) {
  if (value == null || value === '') return '-';
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(value)) return new Date(value).toLocaleString();
  if (Array.isArray(value)) return value.join('、');
  return String(value);
}

function toFormData(row: Row | null, formFields: Field[]) {
  const data: Record<string, string> = {};
  formFields.forEach((field) => {
    const raw = row ? valueAt(row, field.name) : '';
    data[field.name] = field.type === 'datetime-local' && raw ? new Date(raw).toISOString().slice(0, 16) : String(raw ?? '');
  });
  return data;
}

function normalizeBody(data: Record<string, string>, formFields: Field[]) {
  const body: Record<string, unknown> = {};
  formFields.forEach((field) => {
    const value = data[field.name];
    if (value === '') return;
    body[field.name] = field.type === 'number' ? Number(value) : field.type === 'datetime-local' ? new Date(value).toISOString() : value;
  });
  return body;
}

export default function ManagementPage({ kind }: { kind: Kind }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [areas, setAreas] = useState<Row[]>([]);
  const [keyword, setKeyword] = useState('');
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState<Row | null>(null);
  const [editing, setEditing] = useState<Row | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [health, setHealth] = useState<'checking' | 'ok' | 'error'>('checking');
  const [socketConnected, setSocketConnected] = useState(socket.connected);

  const formFields = fields[kind] ?? [];

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const areaRows = await api.areas();
      setAreas(areaRows as Row[]);
      if (kind === 'areas') setRows(areaRows as Row[]);
      if (kind === 'devices') {
        const params = new URLSearchParams(filters);
        setRows(await api.devices(params.toString() ? `?${params}` : '') as Row[]);
      }
      if (kind === 'alarms') {
        const params = new URLSearchParams(filters);
        setRows(await api.alarms(params.toString() ? `?${params}` : '') as Row[]);
      }
      if (kind === 'patrols') {
        const params = new URLSearchParams(filters);
        setRows(await api.patrolTasks(params.toString() ? `?${params}` : '') as Row[]);
      }
      if (kind === 'videos') setRows(await api.videos() as Row[]);
      if (kind === 'analysis') setRows(await api.analysisHistory(filters.areaId || 'all', 30) as Row[]);
      if (kind === 'settings') {
        await api.health();
        setHealth('ok');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载失败');
      if (kind === 'settings') setHealth('error');
    } finally {
      setLoading(false);
    }
  }, [filters, kind]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (kind !== 'settings') return undefined;
    socket.connect();
    const onConnect = () => setSocketConnected(true);
    const onDisconnect = () => setSocketConnected(false);
    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
    };
  }, [kind]);

  const filteredRows = useMemo(() => rows.filter((row) => JSON.stringify(row).includes(keyword)), [keyword, rows]);

  const openCreate = () => {
    setEditing(null);
    setCreating(true);
    setForm(toFormData(null, formFields));
  };

  const openEdit = (row: Row) => {
    setEditing(row);
    setCreating(false);
    setForm(toFormData(row, formFields));
  };

  const saveForm = async () => {
    const body = normalizeBody(form, formFields);
    if (kind === 'devices' && editing) delete body.id;
    if (kind === 'areas') editing ? await api.updateArea(editing.id, body) : await api.createArea(body);
    if (kind === 'devices') editing ? await api.updateDevice(editing.id, body) : await api.createDevice(body);
    if (kind === 'patrols') editing ? await api.updatePatrolTask(editing.id, body) : await api.createPatrolTask(body);
    if (kind === 'videos' && editing) await api.updateVideo(editing.id, body);
    setEditing(null);
    setCreating(false);
    await load();
  };

  const removeRow = async (row: Row) => {
    if (!window.confirm('确认删除这条数据？')) return;
    if (kind === 'areas') await api.deleteArea(row.id);
    if (kind === 'devices') await api.deleteDevice(row.id);
    if (kind === 'alarms') await api.deleteAlarm(row.id);
    if (kind === 'patrols') await api.deletePatrolTask(row.id);
    await load();
  };

  const handleAlarm = async (row: Row) => {
    await api.handleAlarm(row.id);
    await load();
  };

  const toggleTask = async (row: Row) => {
    const order: TaskStatus[] = ['pending', 'running', 'completed'];
    const next = order[(order.indexOf(row.status) + 1) % order.length];
    await api.updatePatrolStatus(row.id, next);
    await load();
  };

  if (kind === 'settings') {
    return (
      <main className="h-[calc(100vh-86px)] px-4 pb-4">
        <Panel title={titles[kind]} className="h-full">
          <div className="grid grid-cols-3 gap-3 text-sm">
            <StatusCard label="后端 API" value={API_BASE_URL} status={health === 'ok' ? 'online' : health === 'checking' ? 'warning' : 'offline'} />
            <StatusCard label="Socket.IO" value={SOCKET_URL} status={socketConnected ? 'online' : 'warning'} />
            <StatusCard label="刷新策略" value="API 首屏加载 + WebSocket 实时推送" status="online" />
          </div>
          <div className="mt-4 rounded border border-cyan-400/20 bg-cyan-400/5 p-4 text-sm leading-7 text-slate-300">
            当前原型已接入 Express、Prisma SQLite 和 Socket.IO。后续替换真实物联网平台时，可保持前端事件名不变，将模拟器替换为 MQTT、时序数据库或视频流网关。
          </div>
        </Panel>
      </main>
    );
  }

  const canCreate = ['areas', 'devices', 'patrols'].includes(kind);
  const canEdit = ['areas', 'devices', 'patrols', 'videos'].includes(kind);
  const canDelete = ['areas', 'devices', 'alarms', 'patrols'].includes(kind);

  return (
    <main className="h-[calc(100vh-86px)] px-4 pb-4">
      <Panel title={titles[kind]} className="h-full">
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="输入关键字筛选" className="w-72 rounded border border-cyan-400/25 bg-slate-950/40 px-3 py-2 text-sm outline-none focus:border-cyan-200" />
          {kind === 'devices' && <FilterSelect label="区域" value={filters.areaId ?? ''} onChange={(value) => setFilters((prev) => ({ ...prev, areaId: value }))} options={areas.map((area) => ({ label: area.name, value: area.id }))} />}
          {kind === 'devices' && <FilterSelect label="类型" value={filters.type ?? ''} onChange={(value) => setFilters((prev) => ({ ...prev, type: value }))} options={deviceTypeOptions} />}
          {kind === 'devices' && <FilterSelect label="状态" value={filters.status ?? ''} onChange={(value) => setFilters((prev) => ({ ...prev, status: value }))} options={deviceStatusOptions} />}
          {kind === 'alarms' && <FilterSelect label="等级" value={filters.level ?? ''} onChange={(value) => setFilters((prev) => ({ ...prev, level: value }))} options={alarmLevelOptions} />}
          {kind === 'alarms' && <FilterSelect label="状态" value={filters.status ?? ''} onChange={(value) => setFilters((prev) => ({ ...prev, status: value }))} options={alarmStatusOptions} />}
          {kind === 'patrols' && <FilterSelect label="状态" value={filters.status ?? ''} onChange={(value) => setFilters((prev) => ({ ...prev, status: value }))} options={patrolStatusOptions} />}
          {kind === 'analysis' && <FilterSelect label="区域" value={filters.areaId ?? 'all'} onChange={(value) => setFilters((prev) => ({ ...prev, areaId: value || 'all' }))} options={[{ label: '全局', value: 'all' }, ...areas.map((area) => ({ label: area.name, value: area.id }))]} />}
          <button className="inline-flex items-center gap-2 rounded border border-cyan-400/25 px-4 py-2 text-sm text-cyan-100 hover:bg-cyan-400/10" onClick={load}><RefreshCcw size={16} />刷新</button>
          <button className="rounded border border-cyan-400/25 px-4 py-2 text-sm text-slate-300" onClick={() => { setKeyword(''); setFilters({}); }}>重置</button>
          {canCreate && <button className="ml-auto inline-flex items-center gap-2 rounded border border-cyan-300/40 bg-cyan-400/10 px-4 py-2 text-sm text-cyan-100 hover:bg-cyan-400/20" onClick={openCreate}><Plus size={16} />新增</button>}
        </div>
        {error && <div className="mb-3 rounded border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">{error}</div>}
        {kind === 'analysis' && <AnalysisTrend rows={filteredRows} />}
        <div className="overflow-hidden rounded border border-cyan-400/20">
          <div className="grid bg-cyan-400/10 px-3 py-2 text-xs text-slate-300" style={{ gridTemplateColumns: `repeat(${columns[kind].length}, minmax(0, 1fr)) 180px` }}>
            {columns[kind].map((column) => <span key={column.key}>{column.label}</span>)}<span>操作</span>
          </div>
          <div className="max-h-[calc(100vh-250px)] overflow-auto">
            {filteredRows.map((row) => (
              <div key={row.id} className="grid items-center border-t border-cyan-400/10 px-3 py-2 text-sm hover:bg-cyan-400/8" style={{ gridTemplateColumns: `repeat(${columns[kind].length}, minmax(0, 1fr)) 180px` }}>
                {columns[kind].map((column) => {
                  const value = valueAt(row, column.key);
                  if (column.status) return <span key={column.key}><StatusBadge value={String(value)} /></span>;
                  return <span key={column.key} className="truncate">{displayValue(value)}</span>;
                })}
                <div className="flex gap-2">
                  <button onClick={() => setSelected(row)} className="rounded border border-cyan-400/25 px-3 py-1 text-xs text-cyan-100 hover:bg-cyan-400/12">详情</button>
                  {canEdit && <button onClick={() => openEdit(row)} className="rounded border border-cyan-400/25 px-3 py-1 text-xs text-cyan-100 hover:bg-cyan-400/12">编辑</button>}
                  {kind === 'alarms' && row.status !== 'handled' && <button onClick={() => handleAlarm(row)} className="rounded border border-emerald-300/30 px-3 py-1 text-xs text-emerald-200 hover:bg-emerald-400/12">处理</button>}
                  {kind === 'patrols' && <button onClick={() => toggleTask(row)} className="rounded border border-yellow-300/30 px-3 py-1 text-xs text-yellow-100 hover:bg-yellow-400/12">流转</button>}
                  {canDelete && <button onClick={() => removeRow(row)} className="rounded border border-rose-300/30 px-2 py-1 text-xs text-rose-200 hover:bg-rose-400/12"><Trash2 size={14} /></button>}
                </div>
              </div>
            ))}
            {!filteredRows.length && <div className="p-8 text-center text-sm text-slate-400">{loading ? '加载中...' : '暂无数据'}</div>}
          </div>
        </div>
      </Panel>
      <Modal title={`${titles[kind]}详情`} open={selected !== null} onClose={() => setSelected(null)} wide>
        <pre className="whitespace-pre-wrap rounded border border-cyan-400/20 bg-slate-950/50 p-3 text-xs leading-6 text-cyan-50">{JSON.stringify(selected, null, 2)}</pre>
      </Modal>
      <Modal title={creating ? `新增${titles[kind]}` : `编辑${titles[kind]}`} open={creating || editing !== null} onClose={() => { setCreating(false); setEditing(null); }}>
        <div className="grid grid-cols-2 gap-3 text-sm">
          {formFields.map((field) => (
            <label key={field.name} className="space-y-1">
              <span className="text-slate-300">{field.label}</span>
              {field.type === 'select' ? (
                <select value={form[field.name] ?? ''} onChange={(e) => setForm((prev) => ({ ...prev, [field.name]: e.target.value }))} className="w-full rounded border border-cyan-400/25 bg-slate-950/70 px-3 py-2 outline-none focus:border-cyan-200">
                  <option value="">请选择</option>
                  {field.options?.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
              ) : (
                <input required={field.required} type={field.type ?? 'text'} value={form[field.name] ?? ''} onChange={(e) => setForm((prev) => ({ ...prev, [field.name]: e.target.value }))} className="w-full rounded border border-cyan-400/25 bg-slate-950/70 px-3 py-2 outline-none focus:border-cyan-200" />
              )}
            </label>
          ))}
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button className="rounded border border-cyan-400/25 px-4 py-2 text-slate-300" onClick={() => { setCreating(false); setEditing(null); }}>取消</button>
          <button className="rounded border border-cyan-300/40 bg-cyan-400/10 px-4 py-2 text-cyan-100 hover:bg-cyan-400/20" onClick={saveForm}>保存</button>
        </div>
      </Modal>
    </main>
  );
}

function FilterSelect({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: Array<{ label: string; value: string }> }) {
  return (
    <label className="flex items-center gap-2 text-sm text-slate-300">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)} className="rounded border border-cyan-400/25 bg-slate-950/60 px-2 py-2 text-sm outline-none">
        <option value="">全部</option>
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </label>
  );
}

function AnalysisTrend({ rows }: { rows: Row[] }) {
  const data = rows.slice(-30);
  return (
    <div className="mb-3 rounded border border-cyan-400/20 bg-cyan-400/5 p-3">
      <div className="mb-2 text-sm text-cyan-100">近 30 天智能分析趋势</div>
      <EChart className="h-[190px]" option={{
        grid: { left: 42, right: 24, top: 20, bottom: 28 },
        tooltip: { trigger: 'axis' },
        xAxis: { type: 'category', data: data.map((row) => new Date(row.recordedAt).toLocaleDateString()), axisLabel: { color: '#93a4b8', fontSize: 10 } },
        yAxis: { type: 'value', axisLabel: { color: '#93a4b8' }, splitLine: { lineStyle: { color: 'rgba(56,189,248,0.12)' } } },
        series: [
          { name: '活跃度', type: 'line', smooth: true, data: data.map((row) => row.fishActivity), lineStyle: { color: '#22d3ee' } },
          { name: '均重', type: 'line', smooth: true, data: data.map((row) => row.averageWeight), lineStyle: { color: '#6ee7b7' } }
        ]
      }} />
    </div>
  );
}

function StatusCard({ label, value, status }: { label: string; value: string; status: string }) {
  return (
    <div className="rounded border border-cyan-400/20 bg-cyan-400/5 p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-slate-300">{label}</span>
        <StatusBadge value={status} />
      </div>
      <div className="break-all text-cyan-100">{value}</div>
    </div>
  );
}
