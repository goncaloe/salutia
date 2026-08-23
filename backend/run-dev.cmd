@echo off
REM Arranca o backend com o perfil `dev`: liga ao PostgreSQL externo
REM (credenciais em backend/.env) e dispensa o `docker compose up -d`.
REM
REM As aspas em torno do -D sao obrigatorias no Prompt de Comando / PowerShell:
REM sem elas o mvn.cmd interpreta mal os pontos e falha com
REM "Unknown lifecycle phase".
REM
REM Argumentos extra sao reencaminhados, por exemplo:
REM   run-dev "-Dspring-boot.run.arguments=--seed.count=50"
REM
REM Este ficheiro tem de ser gravado com terminacoes de linha CRLF.

REM setlocal isola o cd: o endlocal implicito no fim repoe o diretorio
REM original, por isso o script pode ser chamado de qualquer pasta.
setlocal
cd /d "%~dp0"
call mvn spring-boot:run "-Dspring-boot.run.profiles=dev" %*
