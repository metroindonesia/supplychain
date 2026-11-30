@echo off
setlocal

set "PORT=9222"
set "USER_DATA_DIR=%TEMP%\chrome-debug"
set "CHROME_BIN="

if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" (
    set "CHROME_BIN=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
) else if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" (
    set "CHROME_BIN=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
) else if exist "%LocalAppData%\Google\Chrome\Application\chrome.exe" (
    set "CHROME_BIN=%LocalAppData%\Google\Chrome\Application\chrome.exe"
) else (
    where chrome.exe >nul 2>&1
    if not errorlevel 1 (
        set "CHROME_BIN=chrome.exe"
    )
)

if not defined CHROME_BIN (
    echo Error: Google Chrome tidak ditemukan di Windows. 1>&2
    exit /b 1
)

echo Menjalankan Chrome dalam mode debug (Port: %PORT%, OS: Windows)...
start "" "%CHROME_BIN%" --remote-debugging-port=%PORT% --user-data-dir="%USER_DATA_DIR%" %*

endlocal
