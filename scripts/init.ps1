$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot

if (-not (Test-Path "$Root\.env")) {
    Copy-Item "$Root\.env.example" "$Root\.env"
    Write-Host "Created .env from .env.example"
}

if (-not (Test-Path "$Root\.venv")) {
    python -m venv "$Root\.venv"
}

& "$Root\.venv\Scripts\python.exe" -m pip install --upgrade pip
& "$Root\.venv\Scripts\python.exe" -m pip install -r "$Root\backend\requirements-dev.txt"

Push-Location "$Root\backend"
try {
    & "$Root\.venv\Scripts\python.exe" -m alembic upgrade head
}
finally {
    Pop-Location
}

Push-Location "$Root\frontend"
try {
    npm.cmd install
}
finally {
    Pop-Location
}

Write-Host "Initialization complete. Run scripts\start-backend.ps1 and scripts\start-frontend.ps1 in separate terminals."

