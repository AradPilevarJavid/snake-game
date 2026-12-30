param([Parameter(Mandatory)][string]$version)

$ErrorActionPreference = "Stop"
$PSNativeCommandUseErrorActionPreference = $true

New-Item -ItemType Directory -Force -Path release | Out-Null
Compress-Archive -Path "dist/Snake" -DestinationPath "release/SnakeGame-$version-windows-x64.zip"

$channelRoot = "publish/stable"
$releaseRoot = "$channelRoot/releases/$version"

New-Item -ItemType Directory -Force -Path $releaseRoot | Out-Null
Copy-Item -Recurse -Force "dist/Snake/*" $releaseRoot

python tools/build_manifest.py `
  --payload "dist/Snake" `
  --output "$channelRoot/version.json" `
  --version $version `
  --channel stable `
  --update-mode optional `
  --release-notes "Built from v$version."

Copy-Item "$channelRoot/version.json" "release/version.json"
if (-not $env:UPDATE_BASE_URL) {
  Write-Host "::notice::Set UPDATE_BASE_URL to add the auto-update launcher package."
  return
}

$updateBaseUri = $null
if (-not [Uri]::TryCreate($env:UPDATE_BASE_URL, [UriKind]::Absolute, [ref]$updateBaseUri) -or
    $updateBaseUri.Scheme -ne "https") {
  throw "Repository variable UPDATE_BASE_URL must be an absolute HTTPS channel URL."
}

$gameRoot = "package/Game"
$versionRoot = "$gameRoot/versions/$version"

New-Item -ItemType Directory -Force -Path $versionRoot | Out-Null

Copy-Item -Force "dist/Launcher.exe" "$gameRoot/Launcher.exe"
Copy-Item -Recurse -Force "dist/Snake/*" $versionRoot

$remoteManifest = Get-Content "publish/stable/version.json" -Raw | ConvertFrom-Json

$installedManifest = [ordered]@{
  schema_version = 1
  version = $version
  entrypoint = $remoteManifest.entrypoint
  files = $remoteManifest.files
}

$installedManifest | ConvertTo-Json -Depth 10 |
  Set-Content "$versionRoot/.installed-manifest.json" -Encoding utf8

[ordered]@{
  version = $version
  directory = $version
  entrypoint = $remoteManifest.entrypoint
} | ConvertTo-Json |
  Set-Content "$gameRoot/active.json" -Encoding utf8

[ordered]@{
  update_base_url = $env:UPDATE_BASE_URL.TrimEnd("/")
  channel = "stable"
  check_timeout_seconds = 8
  download_timeout_seconds = 20
  health_timeout_seconds = 30
} | ConvertTo-Json |
  Set-Content "$gameRoot/launcher-config.json" -Encoding utf8

Compress-Archive -Path "$gameRoot/*" `
  -DestinationPath "release/SnakeGame-$version-windows-launcher-x64.zip"
