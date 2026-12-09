# 本地 API 配置

雷神**不内置任何 API Key**。每个部署实例使用自己的本地配置，
Key 不会上传到 GitHub，也不会同步给其他实例。

## 方式一：网页配置（推荐）

1. 打开 <http://127.0.0.1:8787> 并登录
2. 左侧进入 **系统 → LLM**（`/system/llm`）
3. 点“新增连接”，填写：

| 字段 | DeepSeek 示例 |
| --- | --- |
| 名称 | `deepseek` |
| 格式 | `OpenAI Responses` 或 `OpenAI` |
| Base URL | `https://api.deepseek.com/v1` |
| 模型 | `deepseek-chat` 或 `deepseek-v4-pro` |
| API Key | 你自己的 `sk-...` |

4. 点“测试连接”，通过后保存
5. 把该连接设为默认

Key 保存在本机 PostgreSQL 的 `llm_profiles.api_key` 字段中，只对本实例生效。

## 方式二：启动脚本 / 环境变量

Windows 启动器会读取同目录的 `secrets.local.json`：

```json
{ "openai_api_key": "sk-..." }
```

启动时注入 `OPENAI_API_KEY` 环境变量。

也可以直接设置环境变量：

```powershell
$env:OPENAI_API_KEY = "sk-..."
$env:ARTEX_LLM_PROVIDER = "openai"
$env:ARTEX_LLM_MODEL = "deepseek-chat"
$env:ARTEX_LLM_BASE_URL = "https://api.deepseek.com/v1"
```

Docker / 服务部署时，把同样的变量写进 `.env` 或容器环境变量。

> 网页里的 LLM Profile 优先级更高；如果 UI 里已经配置了连接，
> 以数据库中的 profile 为准。不要同时在两个地方填不同的 Key，避免混淆。

## 更换 / 删除 Key

在 **系统 → LLM** 里编辑或删除对应连接即可。

如果要彻底清空：

```sql
UPDATE llm_profiles SET api_key = '', api_key_hint = '';
```

然后重启实例。

## 多人使用

ARTEX 是单管理员、单租户设计：

- 一个实例只有一套 LLM Profile
- 所有登录用户共用同一个 Key
- 不支持给不同用户分配不同 Key

如果每个人都要用自己的 Key，请各自部署一份雷神；
不要把一个带 Key 的便携包直接发给别人。

## 安全

不要提交或分享：

```text
secrets.local.json
.env
config.json（如果里面写了 Key）
jwt.key
pgdata/
*.log
```

仓库的 `.gitignore` 已经覆盖这些文件。

## 验证

服务是否正常：

```powershell
Invoke-RestMethod http://127.0.0.1:8787/api/health
```

API 是否可用：

1. 在 `系统 → LLM` 点“测试连接”
2. 或直接请求：

```powershell
Invoke-RestMethod https://api.deepseek.com/v1/models `
  -Headers @{ Authorization = "Bearer sk-你的key" }
```

- 返回模型列表：Key 和网络都正常
- 401：Key 无效或已过期
- 超时 / 无法连接：检查防火墙、代理、DNS 或出网限制
