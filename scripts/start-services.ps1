param([string]$Java = $(if ($env:JAVA_HOME) { Join-Path $env:JAVA_HOME 'bin/java.exe' } else { 'java' }))
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$runtime = Join-Path $root '.run'
New-Item -ItemType Directory -Force $runtime | Out-Null
foreach ($service in 'inventory-service', 'order-service') {
    $jar = Join-Path $root "$service/target/$service-1.0.0.jar"
    if (!(Test-Path $jar)) { throw "Build the project with mvn package first. Missing $jar" }
    $port = if ($service -eq 'inventory-service') { 8087 } else { 8088 }
    $listener = [Net.NetworkInformation.IPGlobalProperties]::GetIPGlobalProperties().GetActiveTcpListeners() |
        Where-Object Port -eq $port
    if ($listener) { throw "Port $port is already in use." }
    $proc = Start-Process $Java -WindowStyle Hidden -WorkingDirectory $root -ArgumentList '-jar',("`"$jar`"") -PassThru `
        -RedirectStandardOutput (Join-Path $runtime "$service.log") -RedirectStandardError (Join-Path $runtime "$service-error.log")
    Write-Host "$service PID $($proc.Id) on http://localhost:$port"
}
