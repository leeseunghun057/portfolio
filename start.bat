@echo off
chcp 65001 >nul
setlocal
rem 포트폴리오 로컬 서버: 더블클릭하면 서버를 켜고 브라우저로 연다.
rem 이미 켜져 있으면 브라우저만 연다. 서버는 최소화된 창에서 돌고, 그 창을 닫으면 꺼진다.
rem 이 파일이 있는 폴더를 그대로 연다 (작업본·Project 승격본 어디서든).

set PORT=8780
set URL=http://localhost:%PORT%/

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js를 찾지 못했습니다. https://nodejs.org 에서 설치한 뒤 다시 실행하세요.
  pause
  exit /b 1
)

netstat -ano | findstr /r /c:":%PORT% .*LISTENING" >nul
if errorlevel 1 (
  start "포트폴리오 서버 %PORT% (창을 닫으면 꺼짐)" /min node "%~dp0tools\serve.js" %PORT%
  timeout /t 1 /nobreak >nul
)

start "" "%URL%"
endlocal
