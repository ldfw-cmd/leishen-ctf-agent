# 雷神 / LEISHEN 本地账号找回
# 用法：
#   .\reset-login.ps1                 # 交互输入新密码
#   .\reset-login.ps1 -Password '...' # 直接指定新密码
param(
  [string]$Password = ""
)

$ErrorActionPreference = 'Stop'
$dir = Split-Path -Parent $MyInvocation.MyCommand.Path
$psql = Join-Path $dir 'pg\pgsql\bin\psql.exe'
$pgCtl = Join-Path $dir 'pg\pgsql\bin\pg_ctl.exe'

if (-not (Test-Path $psql)) { throw "找不到 psql: $psql" }

# 密码至少 8 位，与登录页 / 后端校验一致。
if (-not $Password) {
  $secure = Read-Host '输入新密码（至少 8 位）' -AsSecureString
  $bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
  try {
    $Password = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
  } finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
  }
}
if ([string]::IsNullOrWhiteSpace($Password) -or $Password.Length -lt 8) {
  throw '密码至少 8 位。'
}

# 确保 PostgreSQL 在 5433 上运行。
$pgListening = (netstat -ano | Select-String ':5433\s' | Select-String 'LISTENING' | Measure-Object).Count
if (-not $pgListening) {
  Write-Host '[postgres] 启动 127.0.0.1:5433 ...'
  & $pgCtl -D (Join-Path $dir 'pgdata') -o '"-p 5433"' -l (Join-Path $dir 'pg.log') -w start | Out-Null
}

# 用数据库自带的 pgcrypto 生成 bcrypt，和 Go 侧 bcrypt 校验完全兼容。
$sql = @"
set client_min_messages to warning;
create extension if not exists pgcrypto;
update settings
   set value = crypt(:'pw', gen_salt('bf', 10))
 where key = 'auth.password_hash';
insert into settings(key, value) values ('auth.username', 'ARTEX')
on conflict (key) do update set value = excluded.value;
"@

Write-Host '[leishen] 正在重置本地登录凭据 ...'
$tmpDir = Join-Path $dir 'tmp'
New-Item -ItemType Directory -Force $tmpDir | Out-Null
$sqlFile = Join-Path $tmpDir 'reset-login.sql'
try {
  # psql 的 :'var' 变量替换在 -f 文件里生效；直接 -c 不会替换。
  [IO.File]::WriteAllText($sqlFile, $sql, (New-Object Text.UTF8Encoding($false)))
  & $psql -h 127.0.0.1 -p 5433 -U artex -d artex -v ON_ERROR_STOP=1 -v "pw=$Password" -f $sqlFile | Out-Null
  if ($LASTEXITCODE -ne 0) { throw "psql 重置失败（exit $LASTEXITCODE）" }
} finally {
  Remove-Item $sqlFile -Force -ErrorAction SilentlyContinue
}

Write-Host ''
Write-Host '  ✓ 已重置'
Write-Host '  用户名：ARTEX'
Write-Host '  密码：你刚才输入的新密码'
Write-Host ''
Write-Host '  打开：http://127.0.0.1:8787/login'
Write-Host '  若实例未运行，先双击 启动雷神.cmd。'
