param([switch]$H2)
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
function Leer-Secreto([string]$Mensaje) {
    $seguro = Read-Host $Mensaje -AsSecureString
    $ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($seguro)
    try { return [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr) }
}
if (-not $H2) {
    if (-not $env:DB_USER) { $env:DB_USER = 'root' }
    if ($null -eq [Environment]::GetEnvironmentVariable('DB_PASSWORD','Process')) {
        $env:DB_PASSWORD = Leer-Secreto "Contrasena MySQL de $env:DB_USER (Enter si no tiene)"
    }
}
if (-not $env:JWT_SECRET_BASE64) {
    $bytes = New-Object byte[] 32
    $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
    try { $rng.GetBytes($bytes) } finally { $rng.Dispose() }
    $env:JWT_SECRET_BASE64 = [Convert]::ToBase64String($bytes)
    Write-Host 'Clave JWT temporal generada para este arranque.'
}
if (-not $env:ADMIN_EMAIL) {
    $correo = Read-Host 'Correo del administrador (Enter para admin@nutri.cl)'
    if (-not $correo) { $correo = 'admin@nutri.cl' }
    $env:ADMIN_EMAIL = $correo
}
if (-not $env:ADMIN_PASSWORD) {
    do { $env:ADMIN_PASSWORD = Leer-Secreto 'Contrasena del administrador (minimo 8 caracteres)' }
    while ($env:ADMIN_PASSWORD.Length -lt 8)
}
Write-Host 'Si el administrador ya existe, conserva su contrasena original.'
Write-Host 'Swagger: http://localhost:8080/swagger-ui/index.html'
if ($H2) { & .\mvnw.cmd spring-boot:run '-Dspring-boot.run.profiles=h2' }
else { & .\mvnw.cmd spring-boot:run }
exit $LASTEXITCODE
