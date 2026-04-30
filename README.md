# 智慧海洋牧场养殖监测系统

这是一个前后端分离的智慧海洋牧场养殖监测系统原型。前端保留 React + TypeScript + Vite 的深蓝科技大屏效果，后端使用 Express + Prisma + SQLite + Socket.IO 提供真实 REST API、WebSocket 实时推送、数据库存储和设备数据模拟。

## 项目信息

- 作者：刘帅
- 单位：南京大学电子科学与工程学院
- 身份：博士生
- 线上前端：https://smart-ocean-ranch.onrender.com
- 线上后端：https://smart-ocean-ranch-api.onrender.com

## 技术栈

- 前端：React 18、TypeScript、Vite、ECharts、Tailwind CSS、Socket.IO Client
- 后端：Node.js、TypeScript、Express、Prisma ORM、SQLite、Socket.IO、Zod、dotenv、cors、tsx
- 本地端口：前端 `http://localhost:5173`，后端和 Socket.IO `http://localhost:3001`

## 本地运行

### 方式一：分别启动

后端：

```bash
cd server
npm install
npx prisma migrate dev
npm run seed
npm run dev
```

前端：

```bash
npm install
npm run dev
```

### 方式二：根目录一键启动

第一次运行建议先初始化后端数据库：

```bash
cd server
npm install
npx prisma migrate dev
npm run seed
cd ..
npm install
```

之后在根目录启动前后端：

```bash
npm run dev:all
```

健康检查地址：

```text
http://localhost:3001/api/health
```

浏览器打开这个地址看到 JSON 是正常现象；后端是 API 服务，不是可视化页面。可视化大屏在：

```text
http://localhost:5173
```

## 后端接口

后端统一前缀为 `/api`，成功响应格式：

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```

主要接口：

- `GET /api/dashboard/summary`
- `GET/POST/PATCH/DELETE /api/areas`
- `GET/POST/PATCH/DELETE /api/devices`
- `GET /api/water-quality/latest?areaId=a`
- `GET /api/water-quality/history?areaId=a&hours=24`
- `POST /api/water-quality/report`
- `GET/POST/PATCH/DELETE /api/alarms`
- `PATCH /api/alarms/:id/handle`
- `GET/PATCH /api/videos`
- `GET /api/weather/latest`
- `GET /api/weather/history?hours=24`
- `POST /api/weather/report`
- `GET /api/analysis/latest`
- `GET /api/analysis/history?areaId=a&days=30`
- `POST /api/analysis/report`
- `GET/POST/PATCH/DELETE /api/patrol-tasks`
- `PATCH /api/patrol-tasks/:id/status`

Socket.IO 事件：

- `dashboard:update`
- `water-quality:update`
- `device:update`
- `alarm:new`
- `alarm:update`
- `weather:update`
- `analysis:update`
- `patrol:update`

## 数据来源

本地数据来自 SQLite 数据库和后端模拟器：

- Prisma schema：`server/prisma/schema.prisma`
- 默认数据库：`server/prisma/dev.db`
- 种子数据：`server/prisma/seed.ts`
- 模拟器：`server/src/simulators`

`npm run seed` 会初始化养殖区、设备、水质历史、告警、视频源、气象历史、智能分析历史和巡检任务。后端启动后会按周期生成新的水质、设备、气象和智能分析数据，并通过 WebSocket 推送到前端。

## Render 部署后端

仓库根目录已提供 `render.yaml`。当前配置使用 Render Free Web Service，适合演示和联调，不需要绑定付费实例。Free Web Service 的本地文件系统是临时的，服务重启或休眠唤醒后会自动重新迁移并补种子数据。

### 方式一：Blueprint 部署

1. 将本项目推送到 GitHub 或 GitLab。
2. 打开 Render Dashboard。
3. 点击 `New +`。
4. 选择 `Blueprint`。
5. 连接本项目仓库。
6. Render 会读取根目录的 `render.yaml` 并创建 `smart-ocean-ranch-api` 服务。
7. 确认实例类型是 `Free`，等待部署完成。
8. 部署成功后访问：

```text
https://smart-ocean-ranch-api.onrender.com/api/health
```

看到 `{"code":0,"message":"success"}` 即表示后端可用。

### 方式二：手动部署参数

如果不用 Blueprint，也可以手动创建 Web Service：

- Root Directory：仓库根目录
- Runtime：Node
- Instance Type：Free
- Build Command：`cd server && npm ci && npx prisma generate && npm run build`
- Start Command：`cd server && npm run render:start`
- Health Check Path：`/api/health`

环境变量：

```text
NODE_VERSION=22
NODE_ENV=production
DATABASE_URL=file:/tmp/smart-ocean-ranch/dev.db
CORS_ORIGIN=https://smart-ocean-ranch.onrender.com,http://localhost:5173
SIMULATORS_ENABLED=true
```

说明：当前原型使用 SQLite。Free Web Service 不能挂载持久磁盘，所以数据会在重启后重新初始化；如果后续要长期保存真实业务数据，建议改接 Render Postgres、Supabase 或 Neon。

## Render 静态站接入后端

当前前端静态站：

```text
https://smart-ocean-ranch.onrender.com
```

后端部署到 Render 后，需要在静态站的 Environment Variables 中设置：

```text
VITE_API_BASE_URL=https://smart-ocean-ranch-api.onrender.com/api
VITE_SOCKET_URL=https://smart-ocean-ranch-api.onrender.com
```

如果你的后端服务名就叫 `smart-ocean-ranch-api`，前端代码已经内置了这个生产默认值，可以不额外配置环境变量。只有当你改了后端服务名或自定义域名时，才需要在 Render 静态站里覆盖这两个变量。

修改位置：

1. Render Dashboard 进入 `smart-ocean-ranch` 静态站。
2. 打开 `Environment`。
4. 修改上面两个变量。
5. 点击 `Manual Deploy -> Deploy latest commit` 重新部署。

重新部署后，线上前端会通过 Render 后端读取真实 API 数据，并接收 Socket.IO 实时推送。

## 生产启动脚本

Render 使用：

```bash
cd server
npm run render:start
```

这个脚本会依次完成：

1. 确保 SQLite 数据库文件所在目录存在。
2. 执行 `prisma migrate deploy`。
3. 如果数据库为空，自动运行种子数据。
4. 启动 Express + Socket.IO 服务。

## 前端联调入口

前端数据入口集中在：

- `src/services/api.ts`
- `src/services/socket.ts`
- `src/hooks/useRealtimeData.ts`

大屏和管理页已接入真实 API。告警处理会调用 `PATCH /api/alarms/:id/handle`，巡检任务流转会调用 `PATCH /api/patrol-tasks/:id/status`。
