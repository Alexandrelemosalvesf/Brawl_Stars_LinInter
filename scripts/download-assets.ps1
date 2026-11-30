# Download alternativo pelo cliente de rede nativo do Windows.
$ErrorActionPreference = 'Stop'
$projectPath = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$source = Get-Content -LiteralPath (Join-Path $projectPath 'data/brawlers-source.json') -Raw | ConvertFrom-Json
$extra = Get-Content -LiteralPath (Join-Path $projectPath 'data/brawlers-extra.json') -Raw | ConvertFrom-Json
$jobs = @()
foreach ($brawler in @($source.list) + @($extra.list)) {
    $jobs += @{ Local = "img/brawlers/$($brawler.id).png"; Remote = "brawlers/borders/$($brawler.id).png" }
}
foreach ($modeId in @(48000000, 48000002, 48000003, 48000005, 48000006, 48000009, 48000017, 48000020, 48000024)) {
    $jobs += @{ Local = "img/modos/$modeId.png"; Remote = "game-modes/regular/$modeId.png" }
}
$results = $jobs | ForEach-Object -Parallel {
    $job = $_
    $destination = Join-Path $using:projectPath $job.Local
    if (Test-Path -LiteralPath $destination) {
        $bytes = [System.IO.File]::ReadAllBytes($destination)
        if ($bytes.Length -gt 8 -and [System.BitConverter]::ToString($bytes[0..7]) -eq '89-50-4E-47-0D-0A-1A-0A') { return }
    }
    $downloaded = $false
    foreach ($baseUri in @('https://cdn.brawlify.com/', 'https://raw.githubusercontent.com/Brawlify/CDN/master/')) {
        try {
            Invoke-WebRequest -Uri ($baseUri + $job.Remote) -OutFile $destination -TimeoutSec 25 -ErrorAction Stop
            $bytes = [System.IO.File]::ReadAllBytes($destination)
            if ($bytes.Length -lt 8 -or [System.BitConverter]::ToString($bytes[0..7]) -ne '89-50-4E-47-0D-0A-1A-0A') { throw 'Resposta não é PNG' }
            $downloaded = $true
            break
        } catch {
            $lastError = $_.Exception.Message
        }
    }
    if (-not $downloaded) { Write-Output "$($job.Local): $lastError" }
} -ThrottleLimit 6
if ($results) {
    $results | Write-Output
    throw 'Algumas imagens não puderam ser baixadas.'
}
Write-Output '121 imagens locais verificadas e prontas.'
