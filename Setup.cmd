@echo off
setlocal EnableExtensions DisableDelayedExpansion
cd /d "%~dp0" || exit /b 1
set "GH_HOST=github.com"
set "GH_PROMPT_DISABLED="
set "GH_REPO="
set "GH_TOKEN="
set "GITHUB_TOKEN="
set "OWNER="
set "PRIVATE="
set "STAMP="
if exist "OpenSeat-status.txt" (
  echo This folder already has a recorded setup. Check the existing workflow first.
  type "OpenSeat-status.txt"
  pause
  exit /b 1
)
echo OpenSeat - private cloud setup for two authorized VTU accounts
echo.
echo Stop any older automatic application worker first to avoid duplicates.
echo Runs hourly until January 5, 2027 IST. Checks Stipend before Free.
echo Only the VTU portal receives applications. No payments or offer acceptance.
echo Your private GitHub Actions allowance applies. Check remaining minutes and spending limits.
echo https://github.com/settings/billing
echo.
echo The common application message is
findstr /b /c:"const message =" rules.cjs || goto fail
for %%F in (worker.cjs test.cjs rules.cjs openseat.yml) do if not exist %%F goto fail
powershell.exe -NoProfile -Command "if ([DateTimeOffset]::UtcNow -ge [DateTimeOffset]::Parse('2027-01-06T00:00:00+05:30')) { exit 1 }" || goto fail
where.exe gh.exe >nul 2>&1
if errorlevel 1 (
  echo GitHub CLI is needed once to create the private repository.
  choice /c YN /m "Install GitHub CLI using Windows Package Manager"
  if errorlevel 2 goto cancel
  winget.exe install --id GitHub.cli --exact --source winget || goto fail
  set "PATH=%PATH%;%ProgramFiles%\GitHub CLI"
)
where.exe gh.exe >nul 2>&1 || goto fail
gh.exe auth status --hostname github.com
if errorlevel 1 (
  gh.exe auth login --hostname github.com --web --git-protocol https --scopes workflow || goto fail
)
for /f "delims=" %%U in ('gh.exe api user --jq .login') do set "OWNER=%%U"
if not defined OWNER goto fail
for /f "delims=" %%D in ('powershell.exe -NoProfile -Command "Get-Date -Format yyyyMMddHHmmss"') do set "STAMP=%%D"
if not defined STAMP goto fail
set "REPO=%OWNER%/openseat-private-%STAMP%"
echo.
echo A new private repository will be created at https://github.com/%REPO%
echo GitHub Actions will store both logins as secrets and apply using both student profiles.
choice /c YN /m "Set up automatic applications for both authorized accounts"
if errorlevel 2 goto cancel
gh.exe repo create "%REPO%" --private --add-readme || goto fail
for /f "delims=" %%P in ('gh.exe api repos/%REPO% --jq .private') do set "PRIVATE=%%P"
if not "%PRIVATE%"=="true" goto fail
call :upload rules.cjs rules.cjs || goto fail
call :upload test.cjs test.cjs || goto fail
call :upload worker.cjs worker.cjs || goto fail
call :upload openseat.yml .github/workflows/openseat.yml || goto fail
for %%I in (1 2) do (
  echo Enter the VTU email for account %%I at the hidden GitHub CLI prompt.
  gh.exe secret set VTU_EMAIL_%%I --repo "%REPO%" || goto fail
  echo Enter the VTU password for account %%I at the hidden GitHub CLI prompt.
  gh.exe secret set VTU_PASSWORD_%%I --repo "%REPO%" || goto fail
)
echo https://github.com/%REPO%/actions>"OpenSeat-status.txt" || goto fail
gh.exe variable set OPENSEAT_ACTIVE --body true --repo "%REPO%" || goto fail
gh.exe workflow run openseat.yml --repo "%REPO%" -f check_only=false -f resume=false
if errorlevel 1 (
  echo Immediate launch could not be confirmed. The schedule may still be active.
) else (
  echo First run requested. Check the run summary to verify both logins and any submissions.
)
echo Bookmark https://github.com/%REPO%/actions
echo To stop, disable the OpenSeat workflow and cancel any running job.
start "" "https://github.com/%REPO%/actions"
pause
exit /b 0

:upload
set "SRC=%~1"
set "DST=%~2"
powershell.exe -NoProfile -Command "$ErrorActionPreference='Stop'; $data=[Convert]::ToBase64String([IO.File]::ReadAllBytes((Join-Path (Get-Location).Path $env:SRC))); gh.exe api --silent --method PUT ('repos/'+$env:REPO+'/contents/'+$env:DST) -f 'message=Install OpenSeat' -f ('content='+$data); exit $LASTEXITCODE"
exit /b %errorlevel%

:cancel
echo Setup cancelled.
pause
exit /b 0

:fail
echo Setup did not finish. Check the error above. Do not share passwords or authorization codes.
if defined REPO echo Check https://github.com/%REPO%/actions before restarting setup.
pause
exit /b 1
