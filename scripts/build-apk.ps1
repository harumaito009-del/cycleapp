$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$www = Join-Path $root "www"
$android = Join-Path $root "android"

$files = @(
  "index.html",
  "script.js",
  "styles.css",
  "service-worker.js",
  "capacitor.js",
  "capacitor-app.js",
  "capacitor-local-notifications.js",
  "manifest.json",
  "icon-192.png",
  "icon-512.png"
)

New-Item -ItemType Directory -Force -Path $www | Out-Null

foreach ($file in $files) {
  $source = Join-Path $root $file
  if (Test-Path -LiteralPath $source) {
    Copy-Item -LiteralPath $source -Destination (Join-Path $www $file) -Force
  }
}

$assetsSource = Join-Path $root "assets"
$assetsTarget = Join-Path $www "assets"
if (Test-Path -LiteralPath $assetsSource) {
  New-Item -ItemType Directory -Force -Path $assetsTarget | Out-Null
  Copy-Item -LiteralPath (Join-Path $assetsSource "*") -Destination $assetsTarget -Recurse -Force
}

Push-Location $root
try {
  & npx.cmd cap sync android
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}
finally {
  Pop-Location
}

# Capacitor resolves package paths through directory junctions. Gradle then resolves
# those generated relative paths from the physical project location, which can point
# outside this project. Keep every generated plugin path local to this workspace.
$capacitorSettings = Join-Path $android "capacitor.settings.gradle"
if (Test-Path -LiteralPath $capacitorSettings) {
  $settingsContent = Get-Content -Raw -LiteralPath $capacitorSettings
  $settingsContent = [regex]::Replace(
    $settingsContent,
    "new File\('.*?/node_modules/",
    "new File('../node_modules/"
  )
  [System.IO.File]::WriteAllText(
    $capacitorSettings,
    $settingsContent,
    [System.Text.UTF8Encoding]::new($false)
  )
}

if (-not $env:JAVA_HOME) {
  $androidStudioJbr = "C:\Program Files\Android\Android Studio\jbr"
  if (Test-Path -LiteralPath (Join-Path $androidStudioJbr "bin\java.exe")) {
    $env:JAVA_HOME = $androidStudioJbr
  }
}

if ($env:JAVA_HOME) {
  $env:Path = (Join-Path $env:JAVA_HOME "bin") + ";" + $env:Path
}

Push-Location $android
try {
  & .\gradlew.bat assembleDebug
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}
finally {
  Pop-Location
}

$apk = Join-Path $android "app\build\outputs\apk\debug\app-debug.apk"
if (Test-Path -LiteralPath $apk) {
  Get-Item -LiteralPath $apk | Select-Object FullName, LastWriteTime, Length
}
