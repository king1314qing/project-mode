# 入库出库管理系统 · 全栈脚手架

一个可直接运行、方便继续扩展的全栈项目起点。当前已完成注册、登录、后端主动登出、登录态恢复、个人资料修改、用户 CRUD 模板、SQLite 初始化与 Alembic 迁移。

## 技术栈

- 前端：React + TypeScript + Vite + React Router
- 后端：FastAPI + SQLAlchemy 2 + Pydantic
- 数据库：SQLite
- 迁移：Alembic（支持 upgrade、downgrade、自动生成版本）
- 认证：JWT Bearer Token + bcrypt 密码哈希 + token 撤销表
- 测试：Pytest + FastAPI TestClient

## 项目结构

```text
.
├─ frontend/                  React 单页应用
│  └─ src/
│     ├─ api/                 REST 客户端
│     ├─ auth/                登录态 Context
│     ├─ components/          布局与路由守卫
│     └─ pages/               Home / Login / Register / Dashboard / Profile
├─ backend/                   FastAPI 应用
│  ├─ app/
│  │  ├─ api/routes/          REST 路由
│  │  ├─ core/               配置与安全函数
│  │  ├─ db/                 Engine、Session、Base
│  │  ├─ models/             SQLAlchemy 模型
│  │  ├─ schemas/            请求/响应模型
│  │  └─ services/           业务服务
│  └─ tests/                  认证与用户接口测试
├─ migrations/               Alembic 迁移环境与版本文件
├─ scripts/                  Windows 初始化与启动脚本
└─ .env.example              配置示例
```

## 快速开始（Windows PowerShell）

环境要求：Python 3.11+、Node.js 20+。在项目根目录执行：

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\init.ps1
```

初始化脚本会创建 `.venv`、安装前后端依赖、复制 `.env`，并执行数据库迁移。然后打开两个终端分别执行：

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\start-backend.ps1
```

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\start-frontend.ps1
```

- 前端：http://localhost:5173
- 后端：http://127.0.0.1:8000
- Swagger API 文档：http://127.0.0.1:8000/docs
- 健康检查：http://127.0.0.1:8000/api/v1/health

## 手动初始化（macOS / Linux / Windows 通用思路）

```bash
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r backend/requirements-dev.txt
cp .env.example .env
cd backend && alembic upgrade head && cd ..
cd frontend && npm install && cd ..
```

启动后端时工作目录需为 `backend/`：

```bash
cd backend
uvicorn app.main:app --reload
```

另一个终端启动前端：

```bash
cd frontend
npm run dev
```

## 数据库与迁移

默认数据库文件为 `backend/data/app.db`。`DB_PATH` 接受相对路径、绝对路径，也可直接设置完整 SQLite URL。

在 `backend/` 目录执行：

```bash
# 应用全部迁移 / 初始化数据库
alembic upgrade head

# 模型修改后自动生成新迁移
alembic revision --autogenerate -m "add inventory tables"

# 回滚一版
alembic downgrade -1

# 查看迁移状态
alembic current
alembic history
```

切换到 PostgreSQL 或 MySQL 时，可将配置层的 `database_url` 改为环境变量 URL，并安装相应 SQLAlchemy 驱动；模型与大部分迁移结构无需变化。

## API 一览

| 方法 | 地址 | 认证 | 说明 |
|---|---|---:|---|
| `GET` | `/api/v1/health` | 否 | 健康检查 |
| `POST` | `/api/v1/auth/register` | 否 | 注册并返回 token |
| `POST` | `/api/v1/auth/login` | 否 | 用户名或邮箱登录 |
| `POST` | `/api/v1/auth/logout` | 是 | 撤销当前 token |
| `GET` | `/api/v1/users` | 是 | 分页用户列表 |
| `GET` | `/api/v1/users/me` | 是 | 当前用户资料 |
| `GET` | `/api/v1/users/{id}` | 是 | 用户详情 |
| `PATCH` | `/api/v1/users/{id}` | 是且本人 | 修改用户 |
| `DELETE` | `/api/v1/users/{id}` | 是且本人 | 删除用户 |

创建用户由注册接口完成，因此与读取、更新、删除共同构成基础用户 CRUD。生产项目通常应为列表与详情接口继续增加角色权限。

## curl 登录、登出流程

PowerShell 中可使用 `curl.exe` 避免与 `Invoke-WebRequest` 别名混淆。

注册：

```powershell
curl.exe -X POST http://127.0.0.1:8000/api/v1/auth/register `
  -H "Content-Type: application/json" `
  -d '{"username":"demo_user","email":"demo@example.com","password":"Password123!"}'
```

响应中的 `access_token` 保存为变量：

```powershell
$TOKEN = "粘贴 access_token"
curl.exe http://127.0.0.1:8000/api/v1/users/me -H "Authorization: Bearer $TOKEN"
```

登出并撤销 token：

```powershell
curl.exe -X POST http://127.0.0.1:8000/api/v1/auth/logout -H "Authorization: Bearer $TOKEN"
```

再次用同一 token 请求 `/users/me` 会返回 `401`。前端登出时也会调用该接口，然后清除 localStorage。

## 测试与构建

```powershell
# 后端测试
.\.venv\Scripts\python.exe -m pytest backend\tests -q

# 前端静态检查与生产构建
cd frontend
npm.cmd run lint
npm.cmd run build
```

## 环境变量

复制 `.env.example` 为 `.env`。生产环境务必替换 `SECRET_KEY`，并收紧 `CORS_ORIGINS`：

| 变量 | 默认值 | 用途 |
|---|---|---|
| `SECRET_KEY` | 本地开发占位值 | JWT 签名密钥 |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `1440` | token 有效分钟数 |
| `DB_PATH` | `data/app.db` | SQLite 文件路径或 URL |
| `CORS_ORIGINS` | 本地 Vite 地址 | 逗号分隔的允许来源 |
| `LOG_LEVEL` | `INFO` | 后端日志级别 |
| `VITE_API_BASE_URL` | `/api/v1` | 前端 API 地址（写入 `frontend/.env`） |

## 如何扩展业务模块

1. 在 `backend/app/models/` 添加如 `Product`、`Warehouse`、`InboundOrder`、`OutboundOrder` 模型。
2. 在 `backend/app/db/base.py` 导入新模型，运行 `alembic revision --autogenerate`。
3. 在 `schemas/`、`services/`、`api/routes/` 分层实现业务，并注册到 `api/router.py`。
4. 在 `frontend/src/pages/` 添加页面，并在 `App.tsx` 的受保护布局下新增路由。

该结构保持前后端独立启动；开发期由 Vite 将 `/api` 代理到 FastAPI，部署时可用 `VITE_API_BASE_URL` 指向独立后端域名。

