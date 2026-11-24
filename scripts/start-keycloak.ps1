param([Parameter(Mandatory)][string]$KeycloakHome)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$runtime = Join-Path $root '.run'
New-Item -ItemType Directory -Force $runtime | Out-Null
function New-LabSecret {
    $bytes = New-Object byte[] 24
    $random = [Security.Cryptography.RandomNumberGenerator]::Create()
    try { $random.GetBytes($bytes) } finally { $random.Dispose() }
    return 'Lab9-' + [Convert]::ToBase64String($bytes)
}
$credentialFile = Join-Path $runtime 'credentials.json'
if (!(Test-Path $credentialFile)) {
    [ordered]@{ admin = New-LabSecret; userPassword = New-LabSecret; clientSecret = New-LabSecret } |
        ConvertTo-Json | Set-Content -Encoding ASCII $credentialFile
}
$credentials = Get-Content -Raw $credentialFile | ConvertFrom-Json
$distribution = (Resolve-Path $KeycloakHome).Path
$import = Join-Path $distribution 'data/import'
New-Item -ItemType Directory -Force $import | Out-Null
$template = Get-Content -Raw -Encoding UTF8 (Join-Path $root 'keycloak/bdcc-realm.template.json')
$realm = $template.Replace('__USER_PASSWORD__', $credentials.userPassword).Replace('__CLIENT_SECRET__', $credentials.clientSecret)
[IO.File]::WriteAllText((Join-Path $import 'bdcc-realm-realm.json'), $realm, (New-Object Text.UTF8Encoding($false)))
$env:KEYCLOAK_ADMIN = 'admin'
$env:KEYCLOAK_ADMIN_PASSWORD = $credentials.admin
$database = (Join-Path $runtime 'bdcc-keycloak').Replace('\', '/')
$env:KC_DB_URL = "jdbc:h2:file:$database"
& (Join-Path $distribution 'bin/kc.bat') start-dev --http-host=127.0.0.1 --http-port=8080 --import-realm
exit $LASTEXITCODE
