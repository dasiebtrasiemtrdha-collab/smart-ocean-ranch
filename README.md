# 智慧海洋牧场养殖监测系统

这是一个前后端分离的智慧海洋牧场养殖监测系统原型。前端保留 React + TypeScript + Vite 的深蓝科技大屏效果，后端使用 Express + Prisma + SQLite + Socket.IO 提供真实 REST API、WebSocket 实时推送、数据库存储和设备数据模拟。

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

仓库根目录已提供 `render.yaml`。推荐用 Render Blueprint 部署，这样会自动读取构建命令、启动命令、环境变量和 SQLite 持久化磁盘配置。

### Blueprint 部署

1. 将本项目推送到 GitHub 或 GitLab。
2. 打开 Render Dashboard。
3. 点击 `New +`。
4. 选择 `Blueprint`。
5. 连接本项目仓库。
6. Render 会读取根目录的 `render.yaml` 并创建 `smart-ocean-ranch-api` 服务。
7. 确认创建，等待部署完成。
8. 部署成功后访问：

```text
https://你的-render-服务名.onrender.com/api/health
```

看到 `{"code":0,"message":"success"}` 即表示后端可用。

### 手动部署参数

如果不用 Blueprint，也可以手动创建 Web Service：

- Root Directory：仓库根目录
- Runtime：Node
- Build Command：`cd server && npm ci && npx prisma generate && npm run build`
- Start Command：`cd server && npm run render:start`
- Health Check Path：`/api/health`
- Persistent Disk：挂载到 `/opt/render/project/src/server/prisma-data`，大小 1GB

环境变量：

```text
NODE_VERSION=22
NODE_ENV=production
DATABASE_URL=file:/opt/render/project/src/server/prisma-data/dev.db
CORS_ORIGIN=https://smart-ocean-ranch-dashboard.netlify.app,http://localhost:5173
SIMULATORS_ENABLED=true
```

说明：当前原型使用 SQLite。Render 上需要 Persistent Disk 才能持久保存数据库；如果不挂载磁盘，重新部署后数据可能丢失。

## Netlify 部署前端

当前前端站点：

```text
https://smart-ocean-ranch-dashboard.netlify.app
```

后端部署到 Render 后，需要把 Netlify 的环境变量改成 Render 公网地址：

```text
VITE_API_BASE_URL=https://你的-render-服务名.onrender.com/api
VITE_SOCKET_URL=https://你的-render-服务名.onrender.com
```

修改位置：

1. Netlify Dashboard 进入 `smart-ocean-ranch-dashboard` 站点。
2. 打开 `Site configuration`。
3. 进入 `Environment variables`。
4. 修改上面两个变量。
5. 触发一次 `Deploys -> Trigger deploy -> Deploy site`。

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
