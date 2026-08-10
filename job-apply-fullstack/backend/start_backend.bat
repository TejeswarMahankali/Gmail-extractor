@echo off
echo ===================================================
echo Starting QuickApply Spring Boot Backend API
echo ===================================================

cd /d "%~dp0"

set MAVEN_PORTABLE=C:\Users\Admin\.gemini\antigravity\scratch\maven\apache-maven-3.9.6\bin\mvn.cmd

if exist "%MAVEN_PORTABLE%" (
    echo Using Portable Maven...
    "%MAVEN_PORTABLE%" spring-boot:run
) else (
    echo Setting up Apache Maven portable runner...
    node setup_maven.js
    echo.
    echo Downloading Maven files... Please wait 10 seconds then run start_backend.bat again!
)
pause
