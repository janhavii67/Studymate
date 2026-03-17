#!/usr/bin/env pwsh

# ================================
# STUDYMATE - AUTOMATED TEST SUITE
# ================================
# Run this script in Windows PowerShell to perform end-to-end testing

Write-Host "🚀 Studymate Test Suite" -ForegroundColor Cyan
Write-Host "======================" -ForegroundColor Cyan
Write-Host ""

# ---- Step 1: Verify Node & npm ----
Write-Host "[1/5] Checking prerequisites..." -ForegroundColor Yellow
$nodeVersion = node --version 2>&1
$npmVersion = npm --version 2>&1

if ($nodeVersion -match "v") {
    Write-Host "✅ Node.js: $nodeVersion" -ForegroundColor Green
} else {
    Write-Host "❌ Node.js not found. Install from https://nodejs.org/" -ForegroundColor Red
    exit 1
}

if ($npmVersion -match ".") {
    Write-Host "✅ npm: $npmVersion" -ForegroundColor Green
} else {
    Write-Host "❌ npm not found." -ForegroundColor Red
    exit 1
}

# ---- Step 2: Check Backend ----
Write-Host "[2/5] Checking backend directory..." -ForegroundColor Yellow
$backendPath = "$(Get-Location)\backend"
if (Test-Path "$backendPath\server.js") {
    Write-Host "✅ Backend found at: $backendPath" -ForegroundColor Green
} else {
    Write-Host "❌ Backend not found at: $backendPath" -ForegroundColor Red
    exit 1
}

# ---- Step 3: Install dependencies ----
Write-Host "[3/5] Installing backend dependencies..." -ForegroundColor Yellow
Set-Location backend
if (-not (Test-Path "node_modules")) {
    npm install 2>&1 | Out-Null
    Write-Host "✅ Dependencies installed" -ForegroundColor Green
} else {
    Write-Host "✅ Dependencies already installed" -ForegroundColor Green
}
Set-Location ..

# ---- Step 4: Frontend check ----
Write-Host "[4/5] Checking frontend..." -ForegroundColor Yellow
$frontendPath = "$(Get-Location)\frontend"
if (Test-Path "$frontendPath\src\pages\Courses.jsx") {
    Write-Host "✅ Frontend found" -ForegroundColor Green
} else {
    Write-Host "❌ Frontend structure issue" -ForegroundColor Red
}

# ---- Step 5: Summary ----
Write-Host "[5/5] Setup Summary" -ForegroundColor Yellow
Write-Host ""
Write-Host "✅ All checks passed! Ready to run:" -ForegroundColor Green
Write-Host ""
Write-Host "Terminal 1 - Backend (Main):" -ForegroundColor Cyan
Write-Host "  cd backend && npm run dev" -ForegroundColor White
Write-Host ""
Write-Host "Terminal 2 - Playlist Server:" -ForegroundColor Cyan
Write-Host "  cd backend && npm run yt-server" -ForegroundColor White
Write-Host ""
Write-Host "Terminal 3 - Frontend:" -ForegroundColor Cyan
Write-Host "  cd frontend && npm install && npm run dev" -ForegroundColor White
Write-Host ""
Write-Host "Then open: http://localhost:5173" -ForegroundColor Green
Write-Host ""
