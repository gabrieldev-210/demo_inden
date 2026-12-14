# Publica el build de GitHub Pages en la rama gh-pages
$ErrorActionPreference = "Stop"

$repo = "https://github.com/gabrieldev-210/demo_inden.git"
$temp = Join-Path $env:TEMP "demo_inden-pages"

Write-Host "Generando build para GitHub Pages..."
npm run build:pages

if (Test-Path $temp) {
  Remove-Item -Recurse -Force $temp
}
New-Item -ItemType Directory -Path $temp | Out-Null
Get-ChildItem -Path "dist" -Force | Copy-Item -Destination $temp -Recurse -Force

Push-Location $temp
try {
  git init -b gh-pages | Out-Null
  git config user.name "Gabriel Hernández"
  git config user.email "gajeta21@gmail.com"
  git add -A
  git commit -m "Deploy GitHub Pages $(Get-Date -Format 'yyyy-MM-dd HH:mm')" | Out-Null
  git remote add origin $repo
  git push -f origin gh-pages
} finally {
  Pop-Location
}

Write-Host ""
Write-Host "Demo publicada en: https://gabrieldev-210.github.io/demo_inden/"
