@echo off
rem Instala en este PC los dos mods, el panel y la barra: Claude Code los leera de esta carpeta. Doble clic; al acabar,
rem /reload-plugins en cada sesion abierta. Lo hace Herramientas\instalar.ps1. Para uno solo, desde una consola:
rem   "Instalar D-137.cmd" panel     o     "Instalar D-137.cmd" barra
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0Herramientas\instalar.ps1" %*
pause
