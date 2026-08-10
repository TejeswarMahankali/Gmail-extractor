@echo off
echo --------------------------------------------------
echo Starting QuickApply Spring Boot Backend API...
echo --------------------------------------------------

cd /d "%~dp0"

REM Check if java command exists
where java >nul 2>nul
if %errorlevel% neq 0 (
    echo ERROR: Java is not installed or JAVA_HOME is not set in PATH.
    echo Please install JDK 17 or JDK 21 from https://adoptium.net/
    pause
    exit /b 1
)

echo Java executable found! Compiling and launching backend...

if not exist "target\classes" mkdir "target\classes"

javac -d target/classes -cp "lib/*" src/main/java/com/quickapply/model/*.java src/main/java/com/quickapply/repository/*.java src/main/java/com/quickapply/security/*.java src/main/java/com/quickapply/controller/*.java src/main/java/com/quickapply/QuickApplyApplication.java 2>nul

java -cp "target/classes;lib/*" com.quickapply.QuickApplyApplication

pause
