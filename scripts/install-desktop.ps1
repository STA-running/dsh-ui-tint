# install-desktop.ps1 — install this custom theme plugin into a packaged
# DeepSeek Harness desktop app's web profile.
#
# The desktop app (e.g. F:\deepseekharness\DeepSeek Harness) bundles a dsh
# host under resources\host. Its `dsh plugin --profile <name> add` command
# installs profile bundles exactly like the CLI version, so this plugin
# installs into the same profile the desktop boots (`web` by default).
#
# Usage:
#   powershell -ExecutionPolicy Bypass -File scripts/install-desktop.ps1
#   powershell -ExecutionPolicy Bypass -File scripts/install-desktop.ps1 `
#     -DesktopRoot 'F:\deepseekharness\DeepSeek Harness' `
#     -Profile web

param(
  [string]$DesktopRoot = 'F:\deepseekharness\DeepSeek Harness',
  [string]$Profile = 'web',
  [switch]$Uninstall
)

$ErrorActionPreference = 'Stop'

function Fail([string]$message) {
  Write-Error $message
  exit 1
}

$hostCli = Join-Path $DesktopRoot 'resources\host\node_modules\@deepseek-ai\dsh\lib\bin.js'
if (-not (Test-Path $hostCli)) {
  Fail "desktop Host CLI not found at $hostCli — check -DesktopRoot (expected the packaged app directory)"
}

# This repository root is the plugin package root (package.json lives here).
$themePkg = Split-Path -Parent $PSScriptRoot
if (-not (Test-Path (Join-Path $themePkg 'package.json'))) {
  Fail "plugin package.json missing at $themePkg"
}

$node = Get-Command node -ErrorAction SilentlyContinue
if ($null -eq $node) {
  Fail 'node is not on PATH — add a Node.js runtime and retry'
}

$args = @('plugin', '--profile', $Profile)
if ($Uninstall) {
  $args += @('remove', 'link:' + $themePkg)
} else {
  $args += @('add', 'link:' + $themePkg)
}

Write-Host "==> dsh plugin --profile $Profile $(($args | Select-Object -Skip 2) -join ' ')"
& node $hostCli @args
if ($LASTEXITCODE -ne 0) { Fail "dsh plugin failed with exit code $LASTEXITCODE" }

Write-Host ''
Write-Host 'Done. Restart the DeepSeek Harness desktop app to load the custom theme plugin.'
