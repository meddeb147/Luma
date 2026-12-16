@echo off
chcp 65001 >nul
title LUMA - Service WhatsApp
cd /d "%~dp0.."
setlocal EnableDelayedExpansion

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo  Node.js n'est pas installe. Installez la version LTS depuis https://nodejs.org puis relancez ce fichier.
  pause
  exit /b 1
)

if not exist node_modules (
  echo  Premiere installation des modules, patientez...
  call npm install --no-audit --no-fund
)

if exist whatsapp\.env.whatsapp goto run

echo.
echo  ============================================================
echo   LUMA - configuration du service WhatsApp (une seule fois)
echo  ============================================================
echo.
echo  Le service doit utiliser LA MEME base MongoDB que votre site.
echo  Site sur Vercel : Vercel ^> votre projet ^> Settings ^> Environment Variables
echo  copiez la valeur de MONGODB_URI (elle commence par mongodb+srv://), sans guillemets.
echo.
echo  Laissez vide et appuyez sur Entree pour utiliser la base locale (.env.local).
echo.
set "URI="
set /p "URI=MONGODB_URI : "
if not defined URI goto run
set "URI=!URI:"=!"
set "URI=!URI: =!"
if "!URI!"=="" goto run
set "DBN="
set /p "DBN=MONGODB_DB (Entree = luma, comme sur Vercel par defaut) : "
if not defined DBN set "DBN=luma"
set "DBN=!DBN:"=!"
set "DBN=!DBN: =!"
if "!DBN!"=="" set "DBN=luma"
> whatsapp\.env.whatsapp echo MONGODB_URI=!URI!
>> whatsapp\.env.whatsapp echo MONGODB_DB=!DBN!
echo  Enregistre dans website\whatsapp\.env.whatsapp (supprimez ce fichier pour changer de base).

:run
set WA_AUTOCONNECT=1
echo.
echo  Service WhatsApp lance. Le QR code s'affiche ici ET dans Admin ^> WhatsApp.
echo  Sur le telephone : WhatsApp ^> Appareils connectes ^> Connecter un appareil.
echo  Laissez cette fenetre ouverte : si vous la fermez, l'envoi automatique s'arrete.
echo.
:loop
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON whatsapp/worker.mjs
echo.
echo  Le service s'est arrete. Redemarrage dans 10 secondes (fermez la fenetre pour arreter)...
timeout /t 10 /nobreak >nul
goto loop
