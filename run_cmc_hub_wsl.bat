@echo off
setlocal
set SCRIPT_DIR=%~dp0
wsl.exe -e bash -lc "cd /mnt/c/Users/hp/Desktop/MyCMC && bash setup_mycmc.sh"
endlocal
