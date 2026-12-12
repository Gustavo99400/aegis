#Requires -Version 5.1
param(
    [string]$Identity = "aegis-deployer",
    [string]$Network = "testnet",
    [uint32]$FeeBps = 50,
    [string]$ReflectorFxOracle = "CCSSOHTBL3LEWUCBBEB5NJFC2OKFRC74OWEIJIZLRJBGAAU4VMU5NV4W"
)

$ErrorActionPreference = "Stop"

$cargoBin = Join-Path $env:USERPROFILE ".cargo\bin"
if ((Test-Path $cargoBin) -and ($env:PATH -notlike "*$cargoBin*")) {
    $env:PATH = "$cargoBin;$env:PATH"
}

Write-Host "=== [1/4] Building All Aegis Soroban Contracts (WASM) ===" -ForegroundColor Cyan
stellar contract build
if ($LASTEXITCODE -ne 0) { throw "WASM build failed." }

$coreWasm = "target\wasm32v1-none\release\aegis_core.wasm"
$walletWasm = "target\wasm32v1-none\release\aegis_smart_wallet.wasm"
$adminAddress = (stellar keys address $Identity).Trim()

Write-Host ""
Write-Host "=== [2/4] Deploying AegisCore Escrow Vault to Stellar $Network ===" -ForegroundColor Cyan
$coreId = (stellar contract deploy `
    --wasm $coreWasm `
    --source-account $Identity `
    --network $Network `
    --alias aegis_core).Trim()

Write-Host "Deployed AegisCore ID: $coreId" -ForegroundColor Green

Write-Host ""
Write-Host "=== [3/4] Initializing AegisCore & Linking Official Reflector FX Oracle ===" -ForegroundColor Cyan
stellar contract invoke `
    --id $coreId `
    --source-account $Identity `
    --network $Network `
    -- `
    initialize `
    --admin $adminAddress `
    --treasury $adminAddress `
    --fee_bps $FeeBps

stellar contract invoke `
    --id $coreId `
    --source-account $Identity `
    --network $Network `
    -- `
    set_fx_oracle `
    --oracle $ReflectorFxOracle

Write-Host ""
Write-Host "=== [4/4] Uploading AegisSmartWallet (WebAuthn secp256r1) WASM Hash ===" -ForegroundColor Cyan
$walletWasmHash = (stellar contract upload `
    --wasm $walletWasm `
    --source-account $Identity `
    --network $Network).Trim()

Write-Host ""
Write-Host "==================================================================" -ForegroundColor Green
Write-Host "AEGIS DEPLOYED ON STELLAR $($Network.ToUpper())!" -ForegroundColor Green
Write-Host "AegisCore Contract ID      : $coreId"
Write-Host "Reflector SEP-40 FX Oracle : $ReflectorFxOracle"
Write-Host "Passkey Wallet WASM Hash   : $walletWasmHash"
Write-Host "Stellar Expert             : https://stellar.expert/explorer/$Network/contract/$coreId"
Write-Host "==================================================================" -ForegroundColor Green
