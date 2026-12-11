
@echo off
setlocal
title ChargeFlow Automation - Environment Setup

echo.
echo =====================================================
echo       OPENCART AUTOMATION - ENVIRONMENT SETUP
echo =====================================================
echo.

echo [1/9] Installing dotenv...
call npm install dotenv
if errorlevel 1 goto error

echo.
echo [2/9] Installing Faker...
call npm install @faker-js/faker
if errorlevel 1 goto error

echo.
echo [3/9] Installing Luxon...
call npm install luxon
if errorlevel 1 goto error

echo.
echo [4/9] Installing AJV, CSV Parse and XLSX...
call npm install ajv csv-parse xlsx
if errorlevel 1 goto error

echo.
echo [5/9] Installing Axe Playwright...
call npm install @axe-core/playwright
if errorlevel 1 goto error

echo.
echo [6/9] Installing Allure Playwright...
call npm install allure-playwright
if errorlevel 1 goto error

echo.
echo [7/9] Installing Node.js TypeScript definitions...
call npm install -D @types/node
if errorlevel 1 goto error

echo.
echo [8/9] Installing MySQL2...
call npm install mysql2
if errorlevel 1 goto error

echo.
echo [9/9] Installing Playwright browsers...
call npx playwright install
if errorlevel 1 goto error

echo.
echo =====================================================
echo       ENVIRONMENT SETUP SUCCESSFUL!
echo =====================================================
echo All dependencies and browsers installed successfully.
echo.
goto end

:error
echo.
echo =====================================================
echo       ENVIRONMENT SETUP FAILED!
echo =====================================================
echo An installation step failed.
echo Please check the error message above and try again.
echo.
exit /b 1

:end
pause
exit /b 0
