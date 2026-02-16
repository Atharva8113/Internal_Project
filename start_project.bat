@echo off
echo ==========================================
echo    STARTING SMART CAMPUS GIS SYSTEM
echo ==========================================
echo.

echo [1/2] Starting Backend Server (Port 5000)...
start cmd /k "cd backend && npm start"

echo [2/2] Starting Frontend App (Port 5173)...
start cmd /k "cd frontend && npm run dev"

echo.
echo ==========================================
echo    SYSTEM RUNNING!
echo    Frontend: http://localhost:5173
echo    Backend:  http://localhost:5000
echo ==========================================
pause
