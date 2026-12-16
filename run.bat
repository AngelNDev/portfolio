@echo off
setlocal EnableExtensions
cd /d "%~dp0"
title Portfolio - Local Server

set "PORT=5173"
set "NOOPEN="
if /i "%~1"=="--no-open" set "NOOPEN=1"

echo.
echo   ==========================================
echo    PORTFOLIO - local preview
echo   ==========================================
echo.

rem ------------------------------------------------------------
rem  Find the first free port starting at 5173
rem ------------------------------------------------------------
:findport
netstat -an | findstr /r /c:":%PORT% .*LISTENING" >nul 2>nul
if errorlevel 1 goto :port_ok
set /a PORT+=1
goto :findport
:port_ok

rem ------------------------------------------------------------
rem  Find a local server runtime
rem ------------------------------------------------------------
set "PY="
py -3 --version >nul 2>nul
if not errorlevel 1 set "PY=py -3"
if defined PY goto :python_ok
python -c "import sys; sys.exit(0 if sys.version_info[0]==3 else 1)" >nul 2>nul
if not errorlevel 1 set "PY=python"
:python_ok
if defined PY goto :serve_python

where npx >nul 2>nul
if not errorlevel 1 goto :serve_node

echo   Python 3 and Node.js were not found on this PC.
echo   Opening index.html directly in your browser instead...
echo.
if not defined NOOPEN start "" "%~dp0index.html"
pause
exit /b 0

rem ------------------------------------------------------------
:serve_python
echo   URL    : http://localhost:%PORT%/
echo   Folder : %CD%
echo.
echo   Keep this window open while you browse. Press Ctrl+C to stop.
echo.
if not defined NOOPEN start "" "http://localhost:%PORT%/"
%PY% -m http.server %PORT% --bind 127.0.0.1
echo.
echo   Server stopped.
pause
exit /b 0

rem ------------------------------------------------------------
:serve_node
echo   URL    : http://localhost:%PORT%/
echo   Folder : %CD%
echo.
echo   Keep this window open while you browse. Press Ctrl+C to stop.
echo.
if not defined NOOPEN start "" "http://localhost:%PORT%/"
call npx --yes serve -l %PORT% .
echo.
echo   Server stopped.
pause
exit /b 0
