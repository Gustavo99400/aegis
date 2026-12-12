#Requires -Version 5.1
$ErrorActionPreference = "Stop"

$cargoBin = Join-Path $env:USERPROFILE ".cargo\bin"
if ((Test-Path $cargoBin) -and ($env:PATH -notlike "*$cargoBin*")) {
    $env:PATH = "$cargoBin;$env:PATH"
}

Write-Host "=== [1/2] Running Soroban Unit Tests ===" -ForegroundColor Cyan
cargo test
if ($LASTEXITCODE -ne 0) { throw "Unit tests failed." }

Write-Host ""
Write-Host "=== [2/2] Building Optimized Soroban WASM ===" -ForegroundColor Cyan
stellar contract build
if ($LASTEXITCODE -ne 0) { throw "WASM build failed." }

$wasmPath = "target\wasm32v1-none\release\aegis_core.wasm"
if (Test-Path $wasmPath) {
    $fileInfo = Get-Item $wasmPath
    $hash = (Get-FileHash $wasmPath -Algorithm SHA256).Hash.ToLower()
    Write-Host ""
    Write-Host "Build Successful!" -ForegroundColor Green
    Write-Host "WASM Artifact : $wasmPath"
    Write-Host "Size          : $($fileInfo.Length) bytes"
    Write-Host "SHA-256       : $hash"
}
