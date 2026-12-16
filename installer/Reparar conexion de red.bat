@echo off
rem Ejecuta reparar-red.ps1 como administrador (necesario para tocar el firewall).
net session >nul 2>&1
if %errorlevel% neq 0 (
    powershell -NoProfile -Command "Start-Process -FilePath '%~f0' -Verb RunAs"
    exit /b
)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0reparar-red.ps1"
