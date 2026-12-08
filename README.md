# 雷神 · LEISHEN

> 本地优先的 CTF 自主解题控制台。规划、工具调用、证据链与报告闭环，
> 每一步都经过规则、LLM 裁判与人工审批三层防护。

雷神是基于开源项目 ARTEX 的二次开发版：保留其 Planner / Worker / Guard /
证据链 / 报告能力，重做了品牌、登录页、侧栏、仪表盘主题与账户体系。

![登录页](docs/login.png)

![作战台](docs/dashboard.png)

## 功能

- **CTF 作战台**：任务、对话、资产、发现、流量、请求重发、Skill、MCP 工具链
- **多 Agent**：Planner 编排，Worker 并行侦察 / 验证 / 报告
- **三层防护**：规则 → LLM 裁判 → 人工审批，拒绝动作也进入证据链
- **可复现发现**：每次请求 / 响应落盘，报告可追溯
- **本地账户**：用户名可改，密码可在账户菜单修改；提供离线重置脚本
- **深空主题**：蓝紫电光品牌皮肤，响应式登录页与作战台

## 基于 ARTEX

- 上游：[RuoJi6/ARTEX](https://github.com/RuoJi6/ARTEX)（fork 自
  [Autumn-27/ARTEX](https://github.com/Autumn-27/ARTEX)）
- 许可证：**GNU AGPL-3.0**，见 [LICENSE](LICENSE)
- 本仓库是修改版，修改内容与日期见 [NOTICE](NOTICE)。

> 发布衍生作品时必须保留 AGPL-3.0 许可证与上游版权归属。
> 内部 Go module 路径仍为 `github.com/Autumn-27/artex`，以保持上游兼容与可追溯性。

## 从源码构建

### 环境

- Go 1.26+
- Node.js 20+（本仓库前端使用 Next.js 16）
- pnpm 9+
- PostgreSQL 17（本机或容器均可）

### 1. 后端

```bash
go build -o artex ./cmd/artex
```

### 2. 前端（静态导出）

```bash
cd web
pnpm install --frozen-lockfile
NEXT_EXPORT=1 pnpm exec next build
```

把 `web/out/*` 复制到 `server/webui/dist/`，然后构建内嵌前端的单文件：

```bash
mkdir -p server/webui/dist
cp -r web/out/* server/webui/dist/
go build -tags embedui -o artex-embed ./cmd/artex
```

### 3. PostgreSQL

```bash
createdb -h 127.0.0.1 -p 5432 -U artex artex
```

按需修改 `config.example.json` 的 `database` 字段，或设置 `ARTEX_PG_DSN`。

### 4. 启动

```bash
ARTEX_LLM_PROVIDER=openai \
ARTEX_LLM_MODEL=deepseek-chat \
ARTEX_LLM_BASE_URL=https://api.deepseek.com/v1 \
OPENAI_API_KEY=sk-... \
./artex-embed -addr 127.0.0.1:8787 -proxy=
```

打开 <http://127.0.0.1:8787>，首次访问会进入 `/setup` 设置管理员密码。

## Windows 本地部署脚本

`deploy/windows/` 提供了启动、重置密码脚本，但**不包含** PostgreSQL 与编译后的
`artex-embed.exe`。将这两个产物放到脚本同目录后：

```text
deploy/windows/
├── artex-embed.exe
├── pg/                 # 便携 PostgreSQL（可选）
├── pgdata/             # 数据库数据
├── config.json
├── secrets.local.json  # API Key（不要提交）
├── start-leishen.ps1
└── 启动雷神.cmd
```

双击 `启动雷神.cmd` 即可启动。忘记密码时双击 `重置登录密码.cmd`，
脚本会重置本地管理员密码并把用户名恢复为默认值。

## 账户

- 默认用户名：`ARTEX`（可在登录后左下角账户菜单修改）
- 首次启动：在 `/setup` 设置密码
- 修改用户名 / 密码：左下角头像菜单
- 忘记密码：运行 `deploy/windows/reset-login.ps1`

## 目录

```text
cmd/artex/        Go 入口
server/           API、鉴权、调度、内嵌前端
agent/            Planner / Worker / Guard / 报告
skills/           CTF / Web 技能包
web/              Next.js 前端
  src/styles/leishen.css
  src/app/(auth)/login/
  src/app/(main)/dashboard/
  public/logo-*.png
deploy/windows/   Windows 启动与密码重置脚本
docs/             界面截图
```

## 安全边界

- 仅用于自有系统或已获得明确书面授权的 CTF / 安全验证目标。
- 默认只监听 `127.0.0.1`，不要直接暴露公网。
- 默认 `sandbox=local`，工具在宿主进程执行；需要强隔离请使用虚拟机或 Docker 沙箱。
- 不要提交 `config.json`、`secrets.local.json`、`jwt.key`、数据库目录。

## License

GNU Affero General Public License v3.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE).
