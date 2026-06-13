@echo off
echo Starting DocuMinds...

:: Kill existing process on port 5002
echo Checking for existing server on port 5002...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :5002') do (
    echo Killing process %%a
    taskkill /f /pid %%a
)

:: Start Server in a new window
echo Starting Backend...
start "DocuMinds Server" cmd /c "cd server && npm.cmd run dev"

:: Start Client in a new window
echo Starting Frontend...
start "DocuMinds Client" cmd /c "cd client && npm.cmd run dev"

echo Done! Both frontend and backend are starting in separate windows.
pause
