param([switch]$H2, [switch]$Xampp)
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
if ($H2 -and $Xampp) { throw 'Elige solo H2 o XAMPP.' }
# Estos lanzadores son exclusivamente para la BD academica demo.
Remove-Item Env:ADMIN_EMAIL,Env:ADMIN_PASSWORD -ErrorAction SilentlyContinue
if ($H2) { $perfil = 'h2' }
else {
    if ($Xampp) { $perfil = 'xampp,demo' } else { $perfil = 'local,demo' }
    if (-not $env:DB_USER) { $env:DB_USER = 'root' }
    if ($null -eq [Environment]::GetEnvironmentVariable('DB_PASSWORD','Process')) {
        $seguro = Read-Host "Contrasena de BD de $env:DB_USER (Enter si no tiene)" -AsSecureString
        $ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($seguro)
        try { $env:DB_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr) }
        finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr) }
    }
}
Write-Host "Perfil: $perfil. Base academica nutrivida."
Write-Host 'Demo: admin@nutri.cl / paciente@nutri.cl, password 1234.'
Write-Host 'Swagger: http://localhost:8080/swagger-ui/index.html'
& .\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=$perfil"
exit $LASTEXITCODE
