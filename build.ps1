# build.ps1 — gera dist/wa-skins-<versão>.zip pronto para a Chrome Web Store.
# Uso: pwsh ./build.ps1   (ou powershell -File build.ps1)
#
# Usa System.IO.Compression com nomes de entrada em "/" (o Compress-Archive
# antigo do Windows PowerShell 5 grava "\" e a loja pode recusar o pacote).

$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

$manifest = Get-Content manifest.json -Raw | ConvertFrom-Json
$version = $manifest.version

# Apenas o que a extensão precisa em tempo de execução.
$include = @(
  'manifest.json', 'shared.js', 'content.js', 'background.js', 'themes.css',
  'popup.html', 'popup.css', 'popup.js',
  'options.html', 'options.css', 'options.js',
  'icons'
)

foreach ($item in $include) {
  if (-not (Test-Path $item)) { throw "Arquivo ausente: $item" }
}

New-Item -ItemType Directory -Force dist | Out-Null
$zipPath = Join-Path (Resolve-Path dist) "wa-skins-$version.zip"
if (Test-Path $zipPath) { Remove-Item $zipPath }

Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem
$zip = [System.IO.Compression.ZipFile]::Open($zipPath, 'Create')
$count = 0
try {
  foreach ($item in $include) {
    $files = if ((Get-Item $item).PSIsContainer) { Get-ChildItem $item -Recurse -File } else { Get-Item $item }
    foreach ($f in $files) {
      $entry = (Resolve-Path -Relative $f.FullName).TrimStart('.', '\', '/') -replace '\\', '/'
      [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $f.FullName, $entry, 'Optimal') | Out-Null
      $count++
    }
  }
} finally {
  $zip.Dispose()
}

$size = [math]::Round((Get-Item $zipPath).Length / 1KB, 1)
Write-Host "Pacote gerado: dist/wa-skins-$version.zip ($count arquivos, $size KB)"
