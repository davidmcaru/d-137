# Instala en este PC los dos mods de D-137, el panel y la barra: Claude Code los leerá de esta carpeta (la de encima de esta),
# su marketplace local «d-137». Si ya estaban, los quita y los vuelve a poner (por si la carpeta se ha movido). Con
# «-Solo panel» o «-Solo barra», solo ese.
param([ValidateSet('los-dos', 'panel', 'barra')][string]$Solo = 'los-dos')
$carpeta = Split-Path -Parent $PSScriptRoot
$claude = (Get-Command claude -ErrorAction SilentlyContinue).Source
if (-not $claude) {
  # el de la app de escritorio, que no está en el PATH: el más reciente
  $datos = Join-Path $env:LOCALAPPDATA 'Claude-Data'
  $claude = Get-ChildItem -Path $datos -Recurse -Filter claude.exe -ErrorAction SilentlyContinue |
    Where-Object { $_.FullName -like '*claude-code*' } | Sort-Object LastWriteTime -Descending |
    Select-Object -First 1 -ExpandProperty FullName
}
if (-not $claude) {
  Write-Host 'No encuentro Claude Code en este PC: instálalo y vuelve a probar.'
  exit 1
}
Write-Host ('Claude Code: ' + $claude)
Write-Host ('Los mods, desde: ' + $carpeta)
$mods = if ($Solo -eq 'panel') { @('d-137') } elseif ($Solo -eq 'barra') { @('barra') } else { @('d-137', 'barra') }
foreach ($m in @('d-137', 'barra')) { & $claude plugin uninstall ($m + '@d-137') --scope user --keep-data 2>&1 | Out-Null }
& $claude plugin marketplace remove d-137 2>&1 | Out-Null
& $claude plugin marketplace add $carpeta --scope user
foreach ($m in $mods) { & $claude plugin install ($m + '@d-137') --scope user }
Write-Host ''
Write-Host 'Listo. En cada sesión de Claude Code abierta, escribe /reload-plugins.'
