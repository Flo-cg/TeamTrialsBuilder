param(
  [string]$TaskName = "Team Trials Builder Daily Update",
  [string]$Time = "23:10"
)

$ErrorActionPreference = "Stop"
$root = Split-Path $PSScriptRoot -Parent
$updateScript = Join-Path $PSScriptRoot "auto-update.ps1"

if (-not (Test-Path $updateScript)) {
  throw "Could not find $updateScript"
}

$action = New-ScheduledTaskAction `
  -Execute "powershell.exe" `
  -Argument "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$updateScript`"" `
  -WorkingDirectory $root

$trigger = New-ScheduledTaskTrigger -Daily -At $Time

$settings = New-ScheduledTaskSettingsSet `
  -StartWhenAvailable `
  -AllowStartIfOnBatteries `
  -DontStopIfGoingOnBatteries `
  -MultipleInstances IgnoreNew `
  -ExecutionTimeLimit (New-TimeSpan -Hours 2)

$principal = New-ScheduledTaskPrincipal `
  -UserId "$env:USERDOMAIN\$env:USERNAME" `
  -LogonType Interactive `
  -RunLevel Limited

Register-ScheduledTask `
  -TaskName $TaskName `
  -Action $action `
  -Trigger $trigger `
  -Settings $settings `
  -Principal $principal `
  -Description "Fetches the latest GameTora roster and artwork every day at $Time Central European time." `
  -Force | Out-Null

$task = Get-ScheduledTask -TaskName $TaskName
$info = Get-ScheduledTaskInfo -TaskName $TaskName
Write-Host "Installed scheduled task: $($task.TaskName)"
Write-Host "Next run: $($info.NextRunTime)"
Write-Host "Update log: $(Join-Path $root 'data\update.log')"
