#Requires -Version 5.1
param(
    [string]$Identity = "aegis-deployer",
    [string]$Network = "testnet",
    [uint32]$FeeBps = 50,
    [string]$ReflectorFxOracle = "CCSSOHTBL3LEWUCBBEB5NJFC2OKFRC74OWEIJIZLRJBGAAU4VMU5NV4W",
    # Optional JSON file with the BN254 Groth16 verification key (fields alpha_g1, beta_g2,
    # gamma_g2, delta_g2, ic0_g1, ic1_g1 as hex strings). Without it, submit_zk_milestone
    # returns ZkKeyNotConfigured (#17) until the admin calls set_zk_verification_key.
    [string]$ZkVerificationKeyFile = ""
)

$ErrorActionPreference = "Stop"

$cargoBin = Join-Path $env:USERPROFILE ".cargo\bin"
if ((Test-Path $cargoBin) -and ($env:PATH -notlike "*$cargoBin*")) {
    $env:PATH = "$cargoBin;$env:PATH"
}

# Native commands do not throw on failure in Windows PowerShell 5.1: check every exit code.
function Assert-LastExit([string]$Step) {
    if ($LASTEXITCODE -ne 0) { throw "$Step failed (exit code $LASTEXITCODE)." }
}

if ($ZkVerificationKeyFile -and -not (Test-Path $ZkVerificationKeyFile)) {
    throw "ZK verification key file not found: $ZkVerificationKeyFile"
}

Write-Host "=== [1/5] Building All Aegis Soroban Contracts (WASM) ===" -ForegroundColor Cyan
stellar contract build
Assert-LastExit "WASM build"

$coreWasm = "target\wasm32v1-none\release\aegis_core.wasm"
$walletWasm = "target\wasm32v1-none\release\aegis_smart_wallet.wasm"
$adminAddress = (stellar keys address $Identity)
Assert-LastExit "Reading identity '$Identity' (run scripts\setup-testnet.ps1 first)"
$adminAddress = $adminAddress.Trim()

Write-Host ""
Write-Host "=== [2/5] Deploying AegisCore Escrow Vault to Stellar $Network ===" -ForegroundColor Cyan
$coreId = (stellar contract deploy `
    --wasm $coreWasm `
    --source-account $Identity `
    --network $Network `
    --alias aegis_core)
Assert-LastExit "AegisCore deploy"
$coreId = $coreId.Trim()

Write-Host "Deployed AegisCore ID: $coreId" -ForegroundColor Green

Write-Host ""
Write-Host "=== [3/5] Initializing AegisCore & Linking Official Reflector FX Oracle ===" -ForegroundColor Cyan
stellar contract invoke `
    --id $coreId `
    --source-account $Identity `
    --network $Network `
    -- `
    initialize `
    --admin $adminAddress `
    --treasury $adminAddress `
    --fee_bps $FeeBps
Assert-LastExit "initialize"

stellar contract invoke `
    --id $coreId `
    --source-account $Identity `
    --network $Network `
    -- `
    set_fx_oracle `
    --oracle $ReflectorFxOracle
Assert-LastExit "set_fx_oracle"

Write-Host ""
Write-Host "=== [4/5] Configuring BN254 Groth16 Verification Key (ZK milestones) ===" -ForegroundColor Cyan
if ($ZkVerificationKeyFile) {
    stellar contract invoke `
        --id $coreId `
        --source-account $Identity `
        --network $Network `
        -- `
        set_zk_verification_key `
        --vk-file-path $ZkVerificationKeyFile
    Assert-LastExit "set_zk_verification_key"
    $zkStatus = "configured from $ZkVerificationKeyFile"
} else {
    Write-Host "Skipped: pass -ZkVerificationKeyFile <vk.json> to enable submit_zk_milestone." -ForegroundColor Yellow
    $zkStatus = "NOT configured (submit_zk_milestone disabled)"
}

Write-Host ""
Write-Host "=== [5/5] Uploading AegisSmartWallet (WebAuthn secp256r1) WASM Hash ===" -ForegroundColor Cyan
$walletWasmHash = (stellar contract upload `
    --wasm $walletWasm `
    --source-account $Identity `
    --network $Network)
Assert-LastExit "AegisSmartWallet upload"
$walletWasmHash = $walletWasmHash.Trim()

# Write the deployed contract ID into web/.env.local (created from web/.env.example if missing).
$webEnvLocal = Join-Path $PSScriptRoot "..\web\.env.local"
$webEnvExample = Join-Path $PSScriptRoot "..\web\.env.example"
$envLines = @()
if (Test-Path $webEnvLocal) {
    $envLines = @(Get-Content $webEnvLocal)
} elseif (Test-Path $webEnvExample) {
    $envLines = @(Get-Content $webEnvExample)
}
$contractLine = "NEXT_PUBLIC_AEGIS_CONTRACT_ID=$coreId"
if ($envLines -match "^NEXT_PUBLIC_AEGIS_CONTRACT_ID=") {
    $envLines = $envLines | ForEach-Object { if ($_ -match "^NEXT_PUBLIC_AEGIS_CONTRACT_ID=") { $contractLine } else { $_ } }
} else {
    $envLines += $contractLine
}
# UTF-8 without BOM so Next.js reads the first key correctly.
[System.IO.File]::WriteAllLines([System.IO.Path]::GetFullPath($webEnvLocal), [string[]]$envLines, (New-Object System.Text.UTF8Encoding($false)))

Write-Host ""
Write-Host "==================================================================" -ForegroundColor Green
Write-Host "AEGIS DEPLOYED ON STELLAR $($Network.ToUpper())!" -ForegroundColor Green
Write-Host "AegisCore Contract ID      : $coreId"
Write-Host "Reflector SEP-40 FX Oracle : $ReflectorFxOracle"
Write-Host "ZK Verification Key        : $zkStatus"
Write-Host "Passkey Wallet WASM Hash   : $walletWasmHash"
Write-Host "web/.env.local updated     : NEXT_PUBLIC_AEGIS_CONTRACT_ID"
Write-Host "Stellar Expert             : https://stellar.expert/explorer/$Network/contract/$coreId"
Write-Host "==================================================================" -ForegroundColor Green
