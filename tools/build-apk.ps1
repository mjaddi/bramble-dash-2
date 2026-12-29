# Builds the Android app:  powershell -File tools/build-apk.ps1
# Output: dist/BrambleDash2.apk
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$env:JAVA_HOME = 'C:\Users\mjadd\Android\jdk'
$env:ANDROID_HOME = 'C:\Users\mjadd\Android\Sdk'
$env:Path = "$env:JAVA_HOME\bin;$env:Path"
Set-Location $root
node tools/art/build.mjs
node tools/art/icon.mjs
npx cap sync android
if ($LASTEXITCODE -ne 0) { throw 'cap sync failed' }
Set-Location "$root\android"
"sdk.dir=$($env:ANDROID_HOME -replace '\\','/')" | Set-Content local.properties -Encoding ascii
.\gradlew.bat assembleRelease --no-daemon -q
if ($LASTEXITCODE -ne 0) { throw 'gradle build failed' }
New-Item -ItemType Directory -Force "$root\dist" | Out-Null
$apk = Get-ChildItem "$root\android\app\build\outputs\apk\release\*.apk" | Select-Object -First 1
Copy-Item $apk.FullName "$root\dist\BrambleDash2.apk" -Force
Get-Item "$root\dist\BrambleDash2.apk" | Select-Object FullName, Length
