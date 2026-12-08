# Testa, gera o site e publica no GitHub (o GitHub Actions faz o deploy no Pages).
# Uso: powershell -ExecutionPolicy Bypass -File tools\publish.ps1 [-Message "texto"]
param([string]$Message = '')
$ErrorActionPreference = 'Stop'
$env:Path = 'C:\Program Files\Git\cmd;C:\Program Files\GitHub CLI;C:\Program Files\nodejs;' + $env:Path
Set-Location (Split-Path -Parent $PSScriptRoot)

npm test --silent
if ($LASTEXITCODE -ne 0) { Write-Output 'ERRO: testes falharam; nada publicado.'; exit 1 }
npx astro build --silent
if ($LASTEXITCODE -ne 0) { Write-Output 'ERRO: build falhou; nada publicado.'; exit 1 }

git add src tools tests docs public package.json package-lock.json astro.config.mjs README.md CLAUDE.md .github .claude/skills .gitignore .node-version
$changes = git diff --cached --name-only
if (-not $changes) { Write-Output 'Nada mudou; nada a publicar.'; exit 0 }
if (-not $Message) { $Message = 'Atualização diária ' + (Get-Date -Format 'yyyy-MM-dd') }
git commit -q -m $Message
git push -q origin main
if ($LASTEXITCODE -ne 0) { Write-Output 'ERRO: falha no git push (rode "gh auth login" se for autenticação).'; exit 1 }
Write-Output ("Publicado: " + ($changes -join ', '))
Write-Output 'O Cloudflare Pages (prismana-br.pages.dev) atualiza em 1-2 minutos depois do push.'
