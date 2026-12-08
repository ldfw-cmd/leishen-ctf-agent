# 雷神 / LEISHEN 本地启动器
# 用法：  .\start-leishen.ps1 [-Port 8787] [-Open] [-Foreground]
param(
  [int]$Port = 8787,
  [switch]$Open,
  [switch]$Foreground
)

$ErrorActionPreference = 'Stop'
$dir = Split-Path -Parent $MyInvocation.MyCommand.Path
$exe = Join-Path $dir 'artex-embed.exe'

if (-not (Test-Path $exe)) { throw "找不到 $exe" }

# ---- PostgreSQL ----
$listening = (netstat -ano | Select-String ":$Port\s" | Select-String 'LISTENING' | Measure-Object).Count
$pgPort = 5433
$pgListening = (netstat -ano | Select-String ":$pgPort\s" | Select-String 'LISTENING' | Measure-Object).Count
if (-not $pgListening) {
  $pgCtl = Join-Path $dir 'pg\pgsql\bin\pg_ctl.exe'
  if (Test-Path $pgCtl) {
    Write-Host '[postgres] 启动 127.0.0.1:5433 ...'
    & $pgCtl -D (Join-Path $dir 'pgdata') -o '"-p 5433"' -l (Join-Path $dir 'pg.log') -w start | Out-Null
  }
}

# ---- 运行时环境 ----
$env:ARTEX_CONFIG       = Join-Path $dir 'config.json'
$env:ARTEX_LLM_PROVIDER = if ($env:ARTEX_LLM_PROVIDER) { $env:ARTEX_LLM_PROVIDER } else { 'openai' }
$env:ARTEX_LLM_MODEL    = if ($env:ARTEX_LLM_MODEL) { $env:ARTEX_LLM_MODEL } else { 'deepseek-chat' }
$env:ARTEX_LLM_BASE_URL = if ($env:ARTEX_LLM_BASE_URL) { $env:ARTEX_LLM_BASE_URL } else { 'https://api.deepseek.com/v1' }
$env:GOTMPDIR           = Join-Path $dir 'tmp'

# API key 只从环境或本地 secrets.local.json 读取，不写进启动器。
$secretFile = Join-Path $dir 'secrets.local.json'
if (-not $env:OPENAI_API_KEY -and (Test-Path $secretFile)) {
  try {
    $secret = Get-Content $secretFile -Raw | ConvertFrom-Json
    if ($secret.openai_api_key) { $env:OPENAI_API_KEY = [string]$secret.openai_api_key }
  } catch { }
}

# ---- 停掉同一端口的旧实例 ----
$conn = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1
if ($conn) {
  Write-Host "[leishen] 停止旧实例 PID $($conn.OwningProcess) ..."
  Stop-Process -Id $conn.OwningProcess -Force -ErrorAction SilentlyContinue
  Start-Sleep -Milliseconds 800
}

$url = "http://127.0.0.1:$Port/login"
Write-Host "[leishen] $url"

if ($Foreground) {
  Set-Location $dir
  & $exe -addr "127.0.0.1:$Port" -proxy=
  exit $LASTEXITCODE
}

$outLog = Join-Path $dir 'leishen.out.log'
$errLog = Join-Path $dir 'leishen.err.log'
Start-Process -FilePath $exe -ArgumentList '-addr',"127.0.0.1:$Port",'-proxy=' `
  -WorkingDirectory $dir -WindowStyle Hidden `
  -RedirectStandardOutput $outLog -RedirectStandardError $errLog | Out-Null

for ($i = 0; $i -lt 40; $i++) {
  Start-Sleep -Milliseconds 250
  try {
    $health = Invoke-RestMethod -Uri "http://127.0.0.1:$Port/api/health" -TimeoutSec 2
    if ($health.ok) { break }
  } catch { }
}

Write-Host '[leishen] 已就绪。只监听 127.0.0.1，请勿直接暴露公网。'
if ($Open) { Start-Process $url }
