#Requires -Version 5.1
$ErrorActionPreference = "Stop"

# Ensure Cargo / Stellar CLI is in PATH
$cargoBin = Join-Path $env:USERPROFILE ".cargo\bin"
if ((Test-Path $cargoBin) -and ($env:PATH -notlike "*$cargoBin*")) {
    $env:PATH = "$cargoBin;$env:PATH"
}

$identity = if ($env:STELLAR_DEPLOYER_IDENTITY) { $env:STELLAR_DEPLOYER_IDENTITY } else { "aegis-deployer" }

Write-Host "=== Aegis | Stellar Testnet Setup ===" -ForegroundColor Cyan
stellar --version

$existingKeys = stellar keys ls 2>$null
if ($existingKeys -match "^$identity$") {
    Write-Host "Identity '$identity' already exists." -ForegroundColor Yellow
} else {
    Write-Host "Generating and funding Testnet identity '$identity' via Friendbot..." -ForegroundColor Cyan
    stellar keys generate $identity --network testnet --fund
}

$address = stellar keys address $identity
Write-Host ""
Write-Host "Deployer Identity : $identity" -ForegroundColor Green
Write-Host "Public Address    : $address" -ForegroundColor Green
Write-Host "Stellar Expert    : https://stellar.expert/explorer/testnet/account/$address" -ForegroundColor Cyan
