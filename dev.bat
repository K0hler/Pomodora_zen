@echo off
chcp 65001 >nul 2>&1
title Pomodora Zen Dev

if not "%~1"=="" goto direct

:menu
echo.
echo ========================================
echo        Pomodora Zen  Dev Menu
echo ========================================
echo.
echo   1) start        - Dev server
echo   2) start:clear  - Dev server (clear cache)
echo   3) android      - Run on Android
echo   4) ios          - Run on iOS
echo   5) web          - Run in browser
echo   6) test         - Run all tests
echo   7) test:watch   - Tests in watch mode
echo   8) lint         - Run linter
echo   9) install      - Install dependencies
echo   S) storybook    - Storybook UI
echo   0) exit
echo.
set /p choice="Choose [0-9]: "

if "%choice%"=="1" goto start
if "%choice%"=="2" goto startclear
if "%choice%"=="3" goto android
if "%choice%"=="4" goto ios
if "%choice%"=="5" goto web
if "%choice%"=="6" goto test
if "%choice%"=="7" goto testwatch
if "%choice%"=="8" goto lint
if "%choice%"=="9" goto install
if /i "%choice%"=="s" goto storybook
if "%choice%"=="0" exit /b 0
echo Unknown choice: %choice%
goto menu

:direct
if "%~1"=="start"       goto start
if "%~1"=="start:clear" goto startclear
if "%~1"=="android"     goto android
if "%~1"=="ios"         goto ios
if "%~1"=="web"         goto web
if "%~1"=="test"        goto test
if "%~1"=="test:watch"  goto testwatch
if "%~1"=="lint"        goto lint
if "%~1"=="install"     goto install
if "%~1"=="storybook"   goto storybook
echo Unknown command: %~1
echo Usage: dev.bat [start^|start:clear^|android^|ios^|web^|test^|test:watch^|lint^|install^|storybook]
exit /b 1

:start
npx expo start
goto done
:startclear
npx expo start --clear
goto done
:android
npx expo start --android
goto done
:ios
npx expo start --ios
goto done
:web
npx expo start --web
goto done
:test
npm test
goto done
:testwatch
npm test -- --watch
goto done
:lint
npx expo lint
goto done
:install
npm install
goto done
:storybook
set EXPO_PUBLIC_STORYBOOK_ENABLED=true
npx expo start
set EXPO_PUBLIC_STORYBOOK_ENABLED=
goto done

:done
if "%~1"=="" (
    echo.
    echo --- Done ---
    goto menu
)
exit /b 0
