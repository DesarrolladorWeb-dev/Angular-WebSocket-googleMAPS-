@echo off

:: Ejecutar el backend en una nueva ventana
start "Backend Server" cmd /k "cd /d D:\ACCION\ANGULAR\ANGULAR WEBSOCKET\MAPAS\08-server && npm run dev"
start "Backend Server" cmd /k "cd /d D:\ACCION\ANGULAR\ANGULAR WEBSOCKET\MAPAS\08-server && tsc -w"


:: Ejecutar el frontend en una nueva ventana
start "Frontend Angular" cmd /k "cd /d D:\ACCION\ANGULAR\ANGULAR WEBSOCKET\MAPAS\06-mapas && ng serve"
