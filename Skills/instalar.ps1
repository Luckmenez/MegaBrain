# Liga cada skill de Skills/ em ~/.claude/skills/ (Windows) e cria o endereco fixo ~/.claude/megabrain para o vault.
# Usa "junction": um atalho de pasta que nao precisa de administrador. Editar a skill no vault ja vale para o Claude.
# Uso: na pasta do vault, rode  powershell -ExecutionPolicy Bypass -File Skills\instalar.ps1
# (Sem acentos de proposito: o PowerShell 5.1 le este arquivo como ANSI.)

$origem = $PSScriptRoot
$vault = Split-Path $origem -Parent
$claude = Join-Path $HOME '.claude'
$destino = Join-Path $claude 'skills'
New-Item -ItemType Directory -Force -Path $destino | Out-Null

# Endereco fixo do vault: ~/.claude/megabrain aponta para onde o vault estiver nesta maquina.
# Os CLAUDE.md dos projetos importam notas por ele (@~/.claude/megabrain/...), igual em todo computador.
$atalhoVault = Join-Path $claude 'megabrain'
if (Test-Path $atalhoVault) {
    $item = Get-Item $atalhoVault -Force
    if ($item.LinkType -eq 'Junction' -or $item.LinkType -eq 'SymbolicLink') {
        $alvo = @($item.Target)[0]
        if ($alvo -eq $vault) {
            Write-Host "ok        megabrain -> $vault (ja ligado)"
        } else {
            Write-Host "ATENCAO   megabrain aponta para $alvo, nao para $vault. Apague o atalho $atalhoVault e rode de novo."
        }
    } else {
        Write-Host "PULADO    megabrain: ja existe uma pasta de verdade em $atalhoVault. Renomeie e rode de novo."
    }
} else {
    New-Item -ItemType Junction -Path $atalhoVault -Target $vault | Out-Null
    Write-Host "instalado megabrain -> $vault"
}

Get-ChildItem -Path $origem -Directory | Where-Object { Test-Path (Join-Path $_.FullName 'SKILL.md') } | ForEach-Object {
    $link = Join-Path $destino $_.Name
    if (Test-Path $link) {
        $item = Get-Item $link -Force
        if ($item.LinkType -eq 'Junction' -or $item.LinkType -eq 'SymbolicLink') {
            Write-Host "ok        $($_.Name) (ja ligada)"
        } else {
            Write-Host "PULADA    $($_.Name): ja existe uma pasta de verdade em $link. Apague-a ou renomeie e rode de novo."
        }
    } else {
        New-Item -ItemType Junction -Path $link -Target $_.FullName | Out-Null
        Write-Host "instalada $($_.Name)"
    }
}

# Sem autoria do Claude em commit e PR, em toda maquina:
# 1) o Claude Code nao escreve a atribuicao (attribution em ~/.claude/settings.json);
# 2) o hook commit-msg de Skills/git-hooks apaga a linha se ela aparecer mesmo assim.
$settings = Join-Path $claude 'settings.json'
if (Test-Path $settings) {
    $config = Get-Content $settings -Raw -Encoding UTF8 | ConvertFrom-Json
} else {
    $config = New-Object PSObject
}
$atribuicao = [PSCustomObject]@{ commit = ''; pr = ''; sessionUrl = $false }
$config | Add-Member -NotePropertyName attribution -NotePropertyValue $atribuicao -Force
$json = $config | ConvertTo-Json -Depth 20
[System.IO.File]::WriteAllText($settings, $json, (New-Object System.Text.UTF8Encoding($false)))
Write-Host "ok        attribution desligada em $settings"

$hooks = (Join-Path $origem 'git-hooks') -replace '\\', '/'
$atual = git config --global --get core.hooksPath
if (-not $atual -or $atual -eq $hooks) {
    git config --global core.hooksPath $hooks
    Write-Host "ok        git core.hooksPath -> $hooks"
} else {
    Write-Host "ATENCAO   git core.hooksPath ja aponta para $atual. Ajuste a mao para $hooks."
}

# Skills com scripts em Node (pasta ferramentas/ com package.json): instala as dependencias.
$node = Get-Command npm -ErrorAction SilentlyContinue
Get-ChildItem -Path $origem -Directory | ForEach-Object {
    $ferramentas = Join-Path $_.FullName 'ferramentas'
    if (Test-Path (Join-Path $ferramentas 'package.json')) {
        if (-not $node) {
            Write-Host "AVISO     $($_.Name): instale o Node.js e rode o script de novo para usar os scripts dela."
        } else {
            Push-Location $ferramentas
            npm install --silent --no-fund --no-audit | Out-Null
            if ($LASTEXITCODE -eq 0) { Write-Host "npm ok    $($_.Name)/ferramentas" } else { Write-Host "ERRO      npm install em $ferramentas" }
            Pop-Location
        }
    }
}
