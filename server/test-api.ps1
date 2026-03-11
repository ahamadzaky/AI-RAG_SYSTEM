# API Testing Script
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Backend API Testing" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

$baseUrl = "http://localhost:5001"
$headers = @{ 'Content-Type' = 'application/json' }

# Test 1: Health Check
Write-Host "`n[TEST 1] GET /api/health" -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "$baseUrl/api/health" -UseBasicParsing -Method Get
    $data = $response.Content | ConvertFrom-Json
    Write-Host "✅ Status: $($response.StatusCode)" -ForegroundColor Green
    Write-Host "   Response: $($data | ConvertTo-Json -Compress)" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed: $_" -ForegroundColor Red
}

# Test 2: Get Sessions (should be empty)
Write-Host "`n[TEST 2] GET /api/session" -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "$baseUrl/api/session" -UseBasicParsing -Method Get
    $data = $response.Content | ConvertFrom-Json
    Write-Host "✅ Status: $($response.StatusCode)" -ForegroundColor Green
    Write-Host "   Count: $($data.count) sessions" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed: $_" -ForegroundColor Red
}

# Test 3: Ask question without session (should fail)
Write-Host "`n[TEST 3] POST /api/ai/ask (invalid session - should fail)" -ForegroundColor Yellow
try {
    $body = @{
        sessionId = "507f1f77bcf86cd799439011"
        question = "What issues were mentioned?"
    } | ConvertTo-Json

    $response = Invoke-WebRequest -Uri "$baseUrl/api/ai/ask" `
        -UseBasicParsing `
        -Method Post `
        -ContentType "application/json" `
        -Body $body `
        -ErrorAction Stop
    Write-Host "✅ Status: $($response.StatusCode)" -ForegroundColor Green
    Write-Host "   Response: $($response.Content | ConvertFrom-Json | ConvertTo-Json -Compress)" -ForegroundColor Green
} catch {
    $statusCode = $_.Exception.Response.StatusCode.Value__
    Write-Host "✅ Correctly returned error: $statusCode" -ForegroundColor Green
    $errorContent = $_.ErrorDetails.Message | ConvertFrom-Json
    Write-Host "   Error: $($errorContent.error)" -ForegroundColor Green
}

# Test 4: Get embeddings for invalid session
Write-Host "`n[TEST 4] GET /api/ai/embeddings/:sessionId (invalid session - should fail)" -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "$baseUrl/api/ai/embeddings/invalid_id" `
        -UseBasicParsing `
        -Method Get `
        -ErrorAction Stop
    Write-Host "✅ Status: $($response.StatusCode)" -ForegroundColor Green
} catch {
    $statusCode = $_.Exception.Response.StatusCode.Value__
    Write-Host "⚠️  Returned: $statusCode" -ForegroundColor Yellow
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Testing Complete!" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
