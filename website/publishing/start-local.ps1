param([string]$PhpPath = "$PSScriptRoot/.test-runtime/php/php.exe")
$ErrorActionPreference = 'Stop'
$runtime = Join-Path $PSScriptRoot '.test-runtime'
New-Item -ItemType Directory -Path $runtime -Force | Out-Null
$php = (Resolve-Path -LiteralPath $PhpPath).Path
$website = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..')).Path
$router = Join-Path $PSScriptRoot 'plugin-test-router.php'
$running = $false
try {
    $health = Invoke-WebRequest 'http://127.0.0.1:4186/test-mail' -TimeoutSec 2
    if ($health.Content -notlike '*Local mail capture*') { throw 'Port 4186 belongs to a different service.' }
    $running = $true
} catch { if ($_.Exception.Message -like '*different service*') { throw } }
if (!$running) {
    $arguments = @('-d', ('extension_dir="' + (Join-Path (Split-Path $php) 'ext') + '"'), '-d', 'extension=mbstring', '-S', '127.0.0.1:4186', '-t', ('"' + $website + '"'), ('"' + $router + '"'))
    $server = Start-Process -FilePath $php -ArgumentList $arguments -WindowStyle Hidden -PassThru -RedirectStandardOutput (Join-Path $runtime 'server-out.log') -RedirectStandardError (Join-Path $runtime 'server-error.log')
    $server.Id | Set-Content (Join-Path $runtime 'server.pid')
    for ($attempt=0; $attempt -lt 30; $attempt++) {
        try { $null=Invoke-WebRequest 'http://127.0.0.1:4186/wp-json/winding-atlas/v1/content'; break } catch { Start-Sleep -Milliseconds 200 }
    }
}
$session=New-Object Microsoft.PowerShell.Commands.WebRequestSession
$session.Cookies.Add((New-Object System.Net.Cookie('test-admin','yes','/','127.0.0.1')))
$null=Invoke-WebRequest 'http://127.0.0.1:4186/admin-ajax.php' -WebSession $session -Method Post -Body @{action='wac_content';nonce='test-nonce';operation='enable'}
Write-Output 'Local authoring (reads website/content on refresh): http://127.0.0.1:4186/'
Write-Output 'Uploaded plugin snapshot: http://127.0.0.1:4186/?atlas_content=uploaded'
Write-Output 'Local mail capture (no real delivery): http://127.0.0.1:4186/test-mail'
Write-Output 'Local administrator simulator: http://127.0.0.1:4186/test-login'
