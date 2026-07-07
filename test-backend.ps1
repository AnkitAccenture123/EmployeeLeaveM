#!/usr/bin/env powershell
#
# BACKEND TEST SCRIPT
# Tests if the backend API is responding correctly
#

Write-Host "=================================="
Write-Host "Backend API Test Script"
Write-Host "=================================="
Write-Host ""

# Test 1: Backend is running
Write-Host "[1/4] Testing if backend is running..."
try {
	$response = Invoke-WebRequest -Uri "https://localhost:7201/api/leaves/pending" -SkipCertificateCheck -TimeoutSec 5 -ErrorAction Stop
	Write-Host "✅ Backend is running!" -ForegroundColor Green
	Write-Host "    Status: $($response.StatusCode)"
} catch {
	Write-Host "❌ Backend is NOT running" -ForegroundColor Red
	Write-Host "    Error: $($_.Exception.Message)"
	Write-Host ""
	Write-Host "Fix: Start the backend with:" -ForegroundColor Yellow
	Write-Host "  cd C:\Users\ankit.c.srivastav\source\repos\EmployeeLeaveM\"
	Write-Host "  dotnet run"
	exit 1
}

Write-Host ""
Write-Host "[2/4] Testing authentication endpoint..."
try {
	$response = Invoke-WebRequest -Uri "https://localhost:7201/api/auth/login" `
		-Method POST `
		-ContentType "application/json" `
		-Body '{"username":"emp","password":"password123"}' `
		-SkipCertificateCheck `
		-TimeoutSec 5 `
		-ErrorAction Stop

	$data = $response.Content | ConvertFrom-Json
	Write-Host "✅ Authentication endpoint working!" -ForegroundColor Green
	Write-Host "    Token: $($data.token.Substring(0, 20))..."
	$token = $data.token
} catch {
	Write-Host "❌ Authentication failed" -ForegroundColor Red
	Write-Host "    Error: $($_.Exception.Message)"
	exit 1
}

Write-Host ""
Write-Host "[3/4] Testing protected endpoint (Pending Leaves)..."
try {
	$headers = @{
		"Authorization" = "Bearer $token"
	}

	$response = Invoke-WebRequest -Uri "https://localhost:7201/api/leaves/pending" `
		-Headers $headers `
		-SkipCertificateCheck `
		-TimeoutSec 5 `
		-ErrorAction Stop

	$data = $response.Content | ConvertFrom-Json
	Write-Host "✅ Protected endpoint working!" -ForegroundColor Green
	Write-Host "    Pending Leaves Count: $($data.Count)"
	if ($data.Count -gt 0) {
		Write-Host "    First Leave: $($data[0].Id)"
	}
} catch {
	Write-Host "❌ Protected endpoint failed" -ForegroundColor Red
	Write-Host "    Error: $($_.Exception.Message)"
}

Write-Host ""
Write-Host "[4/4] Testing user leaves endpoint..."
try {
	$headers = @{
		"Authorization" = "Bearer $token"
	}

	$response = Invoke-WebRequest -Uri "https://localhost:7201/api/leaves/user/1" `
		-Headers $headers `
		-SkipCertificateCheck `
		-TimeoutSec 5 `
		-ErrorAction Stop

	$data = $response.Content | ConvertFrom-Json
	Write-Host "✅ User leaves endpoint working!" -ForegroundColor Green
	Write-Host "    User Leaves Count: $($data.Count)"
	if ($data.Count -gt 0) {
		Write-Host "    First Leave Status: $($data[0].Status)"
	} else {
		Write-Host "    (No leaves for this user - this is OK on first test)"
	}
} catch {
	Write-Host "❌ User leaves endpoint failed" -ForegroundColor Red
	Write-Host "    Error: $($_.Exception.Message)"
}

Write-Host ""
Write-Host "=================================="
Write-Host "Test Complete!"
Write-Host "=================================="
Write-Host ""
Write-Host "✅ If all tests passed:" -ForegroundColor Green
Write-Host "  1. Backend is running correctly"
Write-Host "  2. Frontend should be able to fetch data"
Write-Host "  3. Dashboards should display data"
Write-Host ""
Write-Host "❌ If tests failed:" -ForegroundColor Red
Write-Host "  1. Check backend is running (dotnet run)"
Write-Host "  2. Check database is initialized"
Write-Host "  3. Check appsettings.json configuration"
