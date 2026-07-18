$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
Push-Location "$Root\frontend"
try {
    npm.cmd run dev
}
finally {
    Pop-Location
}

