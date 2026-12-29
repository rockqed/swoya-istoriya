@echo off
setlocal
rem Launcher for the "Svoya Istoriya" website. Works from the project folder.
set "DIR=%~dp0"
if not exist "%DIR%\package.json" (
  echo package.json not found in "%DIR%"
  pause
  exit /b 1
)
powershell -NoProfile -ExecutionPolicy Bypass -Command "$u='http://localhost:3000'; function T { try { $r=Invoke-WebRequest -Uri $u -UseBasicParsing -TimeoutSec 3; return ($r.StatusCode -eq 200) } catch { return $false } }; if (-not (T)) { Start-Process -FilePath 'cmd.exe' -ArgumentList '/c','npm run dev > dev-server.log 2>&1' -WorkingDirectory '%DIR%' -WindowStyle Hidden; $ok=$false; for($i=0;$i -lt 60;$i++){ Start-Sleep -Seconds 1; if (T) { $ok=$true; break } }; if(-not $ok){ Write-Host 'The local server did not start in 60 seconds. Try running npm run dev manually.'; exit 1 } }; Start-Process $u; exit 0"
if errorlevel 1 pause
exit /b 0
