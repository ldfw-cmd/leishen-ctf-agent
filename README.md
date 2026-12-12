# 雷神 · LEISHEN

> 本地优先的授权渗透测试与漏洞挖掘控制台。资产梳理、漏洞验证、证据链与报告闭环，
> 每一步都经过规则、LLM 裁判与人工审批三层防护。

雷神是基于开源项目 ARTEX 的二次开发版：保留其 Planner / Worker / Guard /
证据链 / 报告能力，重做了品牌、登录页、侧栏、仪表盘主题与账户体系。

![登录页](docs/login.png)

![作战台](docs/dashboard.png)

## 功能

- **渗透测试作战台**：任务、对话、资产、发现、流量、请求重发、Skill、MCP 工具链
- **多 Agent**：Planner 编排，Worker 并行侦察 / 验证 / 报告
- **三层防护**：规则 → LLM 裁判 → 人工审批，拒绝动作也进入证据链
- **可复现发现**：每次请求 / 响应落盘，报告可追溯
- **本地账户**：默认用户名 `ARTEX`，登录后可在账户菜单修改用户名 / 密码
- **深空主题**：蓝紫电光品牌皮肤，响应式登录页与作战台

## 本地 API 配置

雷神不内置任何 API Key。每个用户在自己本地部署后，登录进入
**系统 → LLM**（`/system/llm`）新增自己的连接即可：

```text
格式：OpenAI Responses / OpenAI
Base URL：https://api.deepseek.com/v1
模型：deepseek-chat 或 deepseek-v4-pro
API Key：sk-...
```

Key 只保存在本机数据库 `llm_profiles.api_key`，不会上传。
也可以使用启动脚本读取 `secrets.local.json` 或环境变量。

完整说明见 [docs/API-CONFIG.md](docs/API-CONFIG.md)。

> 一个实例只有一套 LLM Profile，所有登录用户共用同一个 Key。
> 每个人要使用自己的 Key，请各自部署一份。

## 安全说明

本仓库**不包含** API Key、`.env`、`jwt.key`、数据库或运行日志。
首次运行需要你自己配置 PostgreSQL、LLM Provider 和 API Key。

- 仅用于自有系统或已获得明确书面授权的渗透测试 / 安全验证目标。
- 默认只监听 `127.0.0.1`，不要直接暴露公网。
- 默认 `sandbox=local`，工具在宿主进程执行；需要强隔离请使用虚拟机或 Docker 沙箱。

## 从源码构建

### 环境

- Go 1.26+
- Node.js 20+
- pnpm 9+
- PostgreSQL 17

### 1. 后端

```bash
go build -o artex ./cmd/artex
```

### 2. 前端静态导出

```bash
cd web
pnpm install --frozen-lockfile
NEXT_EXPORT=1 pnpm exec next build
```

把 `web/out/*` 复制到 `server/webui/dist/`，再构建内嵌前端：

```bash
mkdir -p server/webui/dist
cp -r web/out/* server/webui/dist/
go build -tags embedui -o artex-embed ./cmd/artex
```

### 3. PostgreSQL

```bash
createdb -h 127.0.0.1 -p 5432 -U artex artex
```

复制 `config.example.json` 为 `config.json`，按需修改 `database` 和 `skill_dir`。
也可以设置 `ARTEX_PG_DSN`。

### 4. 启动

```bash
ARTEX_LLM_PROVIDER=openai \
ARTEX_LLM_MODEL=deepseek-chat \
ARTEX_LLM_BASE_URL=https://api.deepseek.com/v1 \
OPENAI_API_KEY=sk-... \
./artex-embed -addr 127.0.0.1:8787 -proxy=
```

打开 <http://127.0.0.1:8787>，首次访问会进入 `/setup` 设置管理员密码。

## 账户

- 默认登录名：`ARTEX`
- 首次启动：在 `/setup` 设置密码
- 修改用户名 / 密码：左下角头像菜单
- 忘记密码：`deploy/windows/reset-login.ps1`

## 目录

```text
cmd/artex/        Go 入口
server/           API、鉴权、调度、内嵌前端
agent/            Planner / Worker / Guard / 报告
skills/           渗透测试 / Web 技能包
web/              Next.js 前端
  src/styles/leishen.css
  src/app/(auth)/login/
  src/app/(main)/dashboard/
  public/logo-*.png
deploy/windows/   启动 / 重置密码脚本示例
docs/             界面截图
```

## 便携版说明

仓库不提交完整便携包（含 PostgreSQL 二进制和数据库，约 900 MB+），
因为 GitHub 单文件和仓库大小限制不适合放这种二进制运行时。

需要便携版时，建议：

1. 从源码构建；
2. 用 PostgreSQL 17 初始化独立数据目录；
3. 通过 GitHub Releases 发布压缩包，而不是直接提交到 Git；
4. 发布前清空 `llm_profiles.api_key`、`secrets.local.json`、`jwt.key` 和运行日志。

使用者首次启动后，按 [docs/API-CONFIG.md](docs/API-CONFIG.md) 配置自己的 Key。

## 基于 ARTEX

- 上游：[RuoJi6/ARTEX](https://github.com/RuoJi6/ARTEX)（fork 自
  [Autumn-27/ARTEX](https://github.com/Autumn-27/ARTEX)）
- 许可证：**GNU AGPL-3.0**，见 [LICENSE](LICENSE)
- 修改内容与日期见 [NOTICE](NOTICE)。

> 发布衍生作品时必须保留 AGPL-3.0 许可证与上游版权归属。
> 内部 Go module 路径仍为 `github.com/Autumn-27/artex`，以保持上游兼容与可追溯性。
