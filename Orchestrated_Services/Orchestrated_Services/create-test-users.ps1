# Create Test Users and Get Real JWT Tokens
$baseUrl = "http://localhost:8080"

# Helper function to make HTTP requests
function Invoke-APIRequest {
    param(
        [string]$Method = "GET",
        [string]$Uri,
        [hashtable]$Headers = @{},
        [object]$Body = $null
    )
    
    try {
        $params = @{
            Method = $Method
            Uri = $Uri
            UseBasicParsing = $true
            Headers = $Headers
        }
        
        if ($Body) {
            $jsonBody = $Body | ConvertTo-Json -Depth 10
            $params.Body = $jsonBody
            $params.ContentType = "application/json"
        }
        
        $response = Invoke-WebRequest @params
        $content = $response.Content | ConvertFrom-Json
        return @{
            Success = $true
            StatusCode = $response.StatusCode
            Data = $content
        }
    }
    catch {
        return @{
            Success = $false
            StatusCode = $_.Exception.Response.StatusCode.value__
            Error = $_.Exception.Message
            Data = $null
        }
    }
}

Write-Host "Creating Test Users and Getting Real JWT Tokens" -ForegroundColor Green

# Register a customer
Write-Host "Registering Customer..." -ForegroundColor Yellow
$customerData = @{
    firstName = "Test"
    lastName = "Customer"
    email = "customer@test.com"
    password = "password123"
    phoneNumber = "123-456-7890"
    address = "123 Test Street"
    postcode = "B7 4EW"
}

$customerResult = Invoke-APIRequest -Method "POST" -Uri "$baseUrl/api/auth/register" -Body $customerData
if ($customerResult.Success) {
    Write-Host "Customer registered successfully" -ForegroundColor Green
} else {
    Write-Host "Customer registration failed or already exists" -ForegroundColor Yellow
}

# Register a service provider
Write-Host "Registering Service Provider..." -ForegroundColor Yellow
$providerData = @{
    firstName = "Test"
    lastName = "Provider"
    email = "provider@test.com"
    password = "password123"
    phoneNumber = "123-456-7891"
    address = "456 Provider Street"
    postcode = "B7 4EW"
    expertise = @("Plumbing", "Electrical")
    businessBio = "Experienced service provider with 5 years of experience."
}

$providerResult = Invoke-APIRequest -Method "POST" -Uri "$baseUrl/api/auth/register-provider" -Body $providerData
if ($providerResult.Success) {
    Write-Host "Service provider registered successfully" -ForegroundColor Green
} else {
    Write-Host "Service provider registration failed or already exists" -ForegroundColor Yellow
}

# Login as customer
Write-Host "Logging in as Customer..." -ForegroundColor Yellow
$customerLogin = @{
    email = "customer@test.com"
    password = "password123"
}

$customerLoginResult = Invoke-APIRequest -Method "POST" -Uri "$baseUrl/api/auth/login" -Body $customerLogin
if ($customerLoginResult.Success) {
    $customerToken = $customerLoginResult.Data.token
    Write-Host "Customer login successful" -ForegroundColor Green
    Write-Host "Customer Token: $($customerToken.Substring(0, 50))..." -ForegroundColor Cyan
} else {
    Write-Host "Customer login failed" -ForegroundColor Red
}

# Login as service provider
Write-Host "Logging in as Service Provider..." -ForegroundColor Yellow
$providerLogin = @{
    email = "provider@test.com"
    password = "password123"
}

$providerLoginResult = Invoke-APIRequest -Method "POST" -Uri "$baseUrl/api/auth/login" -Body $providerLogin
if ($providerLoginResult.Success) {
    $providerToken = $providerLoginResult.Data.token
    Write-Host "Provider login successful" -ForegroundColor Green
    Write-Host "Provider Token: $($providerToken.Substring(0, 50))..." -ForegroundColor Cyan
} else {
    Write-Host "Provider login failed" -ForegroundColor Red
}

Write-Host "Authentication completed!" -ForegroundColor Green
Write-Host "Customer Token: $customerToken" -ForegroundColor DarkGray
Write-Host "Provider Token: $providerToken" -ForegroundColor DarkGray
