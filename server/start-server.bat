@echo off
REM Set environment variable to handle OpenMP conflicts
set KMP_DUPLICATE_LIB_OK=TRUE

REM Start the Node server
cd /d "%~dp0"
npm start
