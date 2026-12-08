$ErrorActionPreference = 'Stop'
$pidFile=Join-Path $PSScriptRoot '.test-runtime/server.pid'
if (!(Test-Path -LiteralPath $pidFile)) { Write-Output 'No recorded local server.'; exit }
$serverId=[int](Get-Content -LiteralPath $pidFile)
$server=Get-CimInstance Win32_Process -Filter "ProcessId=$serverId"
if (!$server) { Write-Output 'The recorded server is already stopped.'; exit }
if ($server.Name -ne 'php.exe' -or $server.CommandLine -notlike '*plugin-test-router.php*' -or $server.CommandLine -notlike '*127.0.0.1:4186*') { throw 'The recorded PID belongs to another process; it was left running.' }
Stop-Process -Id $serverId
Write-Output 'Stopped the local portfolio PHP server.'
