@echo off
setlocal enabledelayedexpansion

echo ========================================
echo Twite AI Technologies Attendance System
echo ========================================
echo.

REM --- PREREQUISITE CHECKS ---

echo Checking prerequisites...

REM Check for Python
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Error: Python is not installed or not in PATH.
    pause
    exit /b 1
)

REM Check for Node.js
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Error: Node.js is not installed or not in PATH.
    pause
    exit /b 1
)

echo Prerequisite checks passed.
echo.

REM --- VIRTUAL ENVIRONMENT ---

if not exist "venv" (
    echo Creating virtual environment...
    python -m venv venv
    if !errorlevel! neq 0 (
        echo Error: Failed to create virtual environment.
        pause
        exit /b 1
    )
    echo Virtual environment created.
    echo.
)

REM Activate virtual environment
echo Activating virtual environment...
call venv\Scripts\activate.bat

REM --- DEPENDENCIES ---

set INSTALL_DEPS=y
if exist "venv\deps_installed.txt" (
    set /p INSTALL_DEPS="Dependencies already installed. Re-install? (y/n) [n]: "
    if "!INSTALL_DEPS!"=="" set INSTALL_DEPS=n
)

if /i "!INSTALL_DEPS!"=="y" (
    echo.
    echo Upgrading pip...
    python -m pip install --upgrade pip

    echo.
    echo Installing backend dependencies...
    cd backend
    pip install -r requirements.txt
    if !errorlevel! neq 0 (
        echo Error: Failed to install backend dependencies.
        cd ..
        pause
        exit /b 1
    )
    cd ..

    echo.
    echo Installing frontend dependencies...
    cd frontend
    call npm install
    if !errorlevel! neq 0 (
        echo Error: Failed to install frontend dependencies.
        cd ..
        pause
        exit /b 1
    )
    cd ..
    
    echo Installed > "venv\deps_installed.txt"
)

REM --- DATABASE ---

echo.
echo Initializing database...
cd backend
python seed_data.py
if !errorlevel! neq 0 (
    echo Warning: Database initialization had issues.
)
cd ..

REM --- START SERVERS ---

echo.
echo Starting FastAPI backend server...
start "Twite AI Backend" cmd /k "cd backend && ..\venv\Scripts\python.exe -m uvicorn main:app --reload --host 0.0.0.0 --port 8000"

echo.
echo Starting React frontend server...
start "Twite AI Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo Waiting for servers to initialize...
timeout /t 8 /nobreak >nul

REM --- OPEN APP ---

echo.
echo Opening browser...
start http://localhost:5173

echo.
echo ========================================
echo Application started successfully!
echo ========================================
echo Backend: http://localhost:8000
echo Frontend: http://localhost:5173
echo.
echo Default HR Login:
echo Email: admin@twiteai.com
echo Password: admin
echo.
echo Please keep the two new command windows open.
echo To stop the application, close those windows or press Ctrl+C in them.
echo.
pause
