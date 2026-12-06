param()

$ErrorActionPreference = "Stop"
$root = Split-Path $PSScriptRoot -Parent
$dataDir = Join-Path $root "data"
$logPath = Join-Path $dataDir "update.log"
$lockPath = Join-Path $dataDir ".update.lock"

New-Item -ItemType Directory -Force -Path $dataDir | Out-Null

function Write-UpdateLog {
  param([string]$Message)
  $line = "[{0}] {1}" -f (Get-Date -Format "yyyy-MM-dd HH:mm:ss K"), $Message
  Add-Content -LiteralPath $logPath -Value $line -Encoding utf8
  Write-Host $line
}

function Test-StaleLock {
  if (-not (Test-Path $lockPath)) { return $false }
  $age = (Get-Date) - (Get-Item $lockPath).LastWriteTime
  return $age.TotalHours -ge 6
}

if (Test-Path $lockPath) {
  if (Test-StaleLock) {
    Remove-Item -Force $lockPath
  } else {
    Write-UpdateLog "Skipped: another update is already running."
    exit 0
  }
}

New-Item -ItemType File -Path $lockPath -Force | Out-Null

try {
  if ((Test-Path $logPath) -and (Get-Item $logPath).Length -gt 2MB) {
    Move-Item -Force $logPath "$logPath.prev"
  }

  Write-UpdateLog "Starting scheduled GameTora update."
  Push-Location $root
  try {
    $node = (Get-Command node -ErrorAction Stop).Source

    $scrapeOutput = & $node "tools\scrape.mjs" 2>&1
    $scrapeCode = $LASTEXITCODE
    $scrapeOutput | Out-File -FilePath $logPath -Append -Encoding utf8
    if ($scrapeCode -ne 0) {
      throw "scrape.mjs exited with code $scrapeCode"
    }

    $cropOutput = & powershell.exe -NoProfile -ExecutionPolicy Bypass -File (Join-Path $PSScriptRoot "crop-chibis.ps1") 2>&1
    $cropCode = $LASTEXITCODE
    $cropOutput | Out-File -FilePath $logPath -Append -Encoding utf8
    if ($cropCode -ne 0) {
      throw "crop-chibis.ps1 exited with code $cropCode"
    }

    Write-UpdateLog "Scheduled update complete."
    exit 0
  } finally {
    Pop-Location
  }
} catch {
  Write-UpdateLog "Scheduled update failed: $($_.Exception.Message)"
  exit 1
} finally {
  if (Test-Path $lockPath) {
    Remove-Item -Force $lockPath
  }
}
