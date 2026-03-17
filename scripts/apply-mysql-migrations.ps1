param(
  [string]$MysqlCliPath = "C:\xampp\mysql\bin\mysql.exe",
  [string]$DbHost = $env:MYSQL_HOST,
  [string]$DbPort = $env:MYSQL_PORT,
  [string]$Database = $env:MYSQL_DATABASE,
  [string]$DbUser = $env:MYSQL_USER,
  [string]$DbPassword = $env:MYSQL_PASSWORD
)

if (-not (Test-Path $MysqlCliPath)) {
  throw "MySQL client not found at $MysqlCliPath"
}

if (-not $DbHost) { $DbHost = "127.0.0.1" }
if (-not $DbPort) { $DbPort = "3306" }
if (-not $Database) { $Database = "nerra" }
if (-not $DbUser) { $DbUser = "root" }

$commonArgs = @(
  "--host=$DbHost",
  "--port=$DbPort",
  "--user=$DbUser",
  "--default-character-set=utf8mb4"
)

if ($DbPassword -ne $null -and $DbPassword -ne "") {
  $commonArgs += "--password=$DbPassword"
}

$migrationFiles = Get-ChildItem -Path "$PSScriptRoot\..\database\mysql\*.sql" | Sort-Object Name

foreach ($file in $migrationFiles) {
  Write-Host "Applying migration $($file.Name)..."
  $sql = Get-Content -Raw -Path $file.FullName
  $sql | & $MysqlCliPath @commonArgs

  if ($LASTEXITCODE -ne 0) {
    throw "Migration failed: $($file.FullName)"
  }
}

Write-Host "All migrations completed successfully."
