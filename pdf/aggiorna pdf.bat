@echo off
setlocal EnableExtensions EnableDelayedExpansion

rem === Risoluzione cartelle relative allo script ===
set "PDF_DIR=%~dp0"
if "%PDF_DIR:~-1%"=="\" set "PDF_DIR=%PDF_DIR:~0,-1%"
for %%I in ("%PDF_DIR%\..\latex") do set "LATEX_DIR=%%~fI"

set "NO_PAUSE=0"
if /I "%~1"=="--no-pause" set "NO_PAUSE=1"

echo ========================================================
echo   Aggiornamento PDF da file LaTeX
echo   Sorgenti: %LATEX_DIR%
echo   Output:   %PDF_DIR%
echo ========================================================
echo.

if not exist "%LATEX_DIR%" (
    echo [ERRORE] Cartella sorgenti non trovata: "%LATEX_DIR%"
    set "EXIT_CODE=1"
    goto :finish
)

rem === Selezione motore pdflatex (nativo Windows oppure WSL Ubuntu-22.04) ===
set "USE_WSL=0"
where pdflatex >nul 2>&1
if errorlevel 1 (
    where wsl >nul 2>&1
    if errorlevel 1 (
        echo [ERRORE] Nessun compilatore pdflatex trovato ne su Windows ne in WSL.
        set "EXIT_CODE=1"
        goto :finish
    )
    set "USE_WSL=1"
    set "WSL_DISTRO=Ubuntu-22.04"
    echo [INFO] pdflatex non trovato su Windows: uso WSL ^(!WSL_DISTRO!^).
) else (
    echo [INFO] Uso pdflatex nativo di Windows.
)
echo.

set /a FOUND=0
set /a UPDATED=0
set /a FAILED=0

for %%F in ("%LATEX_DIR%\*.tex") do (
    set /a FOUND+=1
    call :compile_one "%%~fF" "%%~nF"
)

echo.
echo ========================================================
echo   Riepilogo: !UPDATED! aggiornati, !FAILED! errori ^(su !FOUND! file .tex^)
echo ========================================================

if !FOUND! EQU 0 (
    echo [AVVISO] Nessun file .tex trovato in "%LATEX_DIR%".
    set "EXIT_CODE=1"
) else if !FAILED! GTR 0 (
    set "EXIT_CODE=1"
) else (
    set "EXIT_CODE=0"
)

:finish
if "%NO_PAUSE%"=="0" (
    echo.
    pause
)
exit /b %EXIT_CODE%

:compile_one
set "TEX_FILE=%~1"
set "BASE_NAME=%~2"
set "OUT_PDF=%PDF_DIR%\%BASE_NAME%.pdf"

echo [COMPILO] %BASE_NAME%.tex ...

if "%USE_WSL%"=="1" goto :compile_wsl

set "BUILD_DIR=%TEMP%\manifesto_pdf_build_%BASE_NAME%"
if exist "!BUILD_DIR!" rd /s /q "!BUILD_DIR!"
mkdir "!BUILD_DIR!" >nul 2>&1

pdflatex -interaction=nonstopmode -halt-on-error -output-directory="!BUILD_DIR!" "!TEX_FILE!" >nul 2>&1
if errorlevel 1 goto :win_fail
pdflatex -interaction=nonstopmode -halt-on-error -output-directory="!BUILD_DIR!" "!TEX_FILE!" >nul 2>&1
if errorlevel 1 goto :win_fail

copy /Y "!BUILD_DIR!\%BASE_NAME%.pdf" "!OUT_PDF!" >nul
if errorlevel 1 goto :win_fail
if exist "%PDF_DIR%\%BASE_NAME%_error.log" del /q "%PDF_DIR%\%BASE_NAME%_error.log" >nul 2>&1
rd /s /q "!BUILD_DIR!" >nul 2>&1
echo   [OK] Aggiornato: %BASE_NAME%.pdf
set /a UPDATED+=1
exit /b 0

:win_fail
echo   [ERRORE] Compilazione fallita per %BASE_NAME%.tex.
if exist "!BUILD_DIR!\%BASE_NAME%.log" (
    copy /Y "!BUILD_DIR!\%BASE_NAME%.log" "%PDF_DIR%\%BASE_NAME%_error.log" >nul
    echo   [INFO] Log salvato in: "%PDF_DIR%\%BASE_NAME%_error.log"
)
set /a FAILED+=1
exit /b 1

:compile_wsl
set "WSL_BUILD=/tmp/manifesto_pdf_build_%BASE_NAME%"
set "TEX_FWD=!TEX_FILE:\=/!"
set "PDF_FWD=!PDF_DIR:\=/!"
set "WSL_SRC="
set "WSL_DST="

for /f "usebackq delims=" %%P in (`wsl -d %WSL_DISTRO% -- wslpath -u "!TEX_FWD!"`) do set "WSL_SRC=%%P"
for /f "usebackq delims=" %%P in (`wsl -d %WSL_DISTRO% -- wslpath -u "!PDF_FWD!"`) do set "WSL_DST=%%P"
if "!WSL_SRC!"=="" goto :wsl_fail
if "!WSL_DST!"=="" goto :wsl_fail

wsl -d %WSL_DISTRO% -- rm -rf "!WSL_BUILD!"
wsl -d %WSL_DISTRO% -- mkdir -p "!WSL_BUILD!"
wsl -d %WSL_DISTRO% -- pdflatex -interaction=nonstopmode -halt-on-error -output-directory="!WSL_BUILD!" "!WSL_SRC!" >nul 2>&1
if errorlevel 1 goto :wsl_fail
wsl -d %WSL_DISTRO% -- pdflatex -interaction=nonstopmode -halt-on-error -output-directory="!WSL_BUILD!" "!WSL_SRC!" >nul 2>&1
if errorlevel 1 goto :wsl_fail
wsl -d %WSL_DISTRO% -- cp -f "!WSL_BUILD!/%BASE_NAME%.pdf" "!WSL_DST!/%BASE_NAME%.pdf"
if errorlevel 1 goto :wsl_fail
wsl -d %WSL_DISTRO% -- rm -rf "!WSL_BUILD!"

if exist "%PDF_DIR%\%BASE_NAME%_error.log" del /q "%PDF_DIR%\%BASE_NAME%_error.log" >nul 2>&1
echo   [OK] Aggiornato: %BASE_NAME%.pdf
set /a UPDATED+=1
exit /b 0

:wsl_fail
echo   [ERRORE] Compilazione fallita per %BASE_NAME%.tex.
if defined WSL_DST (
    wsl -d %WSL_DISTRO% -- cp -f "!WSL_BUILD!/%BASE_NAME%.log" "!WSL_DST!/%BASE_NAME%_error.log" >nul 2>&1
    if exist "%PDF_DIR%\%BASE_NAME%_error.log" echo   [INFO] Log salvato in: "%PDF_DIR%\%BASE_NAME%_error.log"
)
wsl -d %WSL_DISTRO% -- rm -rf "!WSL_BUILD!" >nul 2>&1
set /a FAILED+=1
exit /b 1
