@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>&1 || goto missing
call npm install
if errorlevel 1 goto failed
if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" (
 set "USE_CHROME=1"
) else (
 call npx playwright install chromium
 if errorlevel 1 goto failed
)
call npm run check
if errorlevel 1 goto failed
call npm test
set "LOGIN=%ERRORLEVEL%"
call npm run evidence
if errorlevel 1 goto failed
if not "%LOGIN%"=="0" goto failed
echo Login suite and capture sequences completed. Inspect all images before sharing.
pause
exit /b 0
:missing
echo Install Node.js 22 with npm first.
:failed
echo A step failed. Check the first error above and review any partial captures.
pause
exit /b 1
