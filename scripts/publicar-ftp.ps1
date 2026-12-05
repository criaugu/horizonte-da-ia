# Envia dist\ (index.html, og.png, robots.txt, .htaccess) para a hospedagem por FTP.
# Uso (na raiz do projeto):  npm run build ; .\scripts\publicar-ftp.ps1
# A senha é pedida na hora e não fica salva em arquivo nenhum.
# Os dados da hospedagem ficam fora do Git, em .publicar.local.json (parte "ftp"; modelo: .publicar.example.json).
param(
  [string]$Servidor,
  [string]$Usuario,
  [string]$Pasta,                            # pasta do subdomínio (confira no hPanel > Domínios > Subdomínios)
  [bool]$Ssl = $true                          # FTPS explícito; use -Ssl $false só se o servidor recusar
)
$destino = Join-Path $PSScriptRoot '...publicar.local.json'
if (Test-Path $destino) {
  $ftp = (Get-Content $destino -Raw -Encoding UTF8 | ConvertFrom-Json).ftp
  if (-not $Servidor) { $Servidor = $ftp.servidor }
  if (-not $Usuario) { $Usuario = $ftp.usuario }
  if (-not $Pasta) { $Pasta = $ftp.pasta }
}
if (-not $Servidor -or -not $Usuario -or -not $Pasta) { throw 'Faltam os dados do FTP: copie .publicar.example.json para .publicar.local.json e preencha a parte "ftp" (ou passe -Servidor, -Usuario e -Pasta).' }
$ErrorActionPreference = 'Stop'
$dist = Join-Path $PSScriptRoot '..\dist'
if (-not (Test-Path (Join-Path $dist 'index.html'))) { throw 'dist\index.html não existe: rode npm run build antes.' }

$senha = Read-Host "Senha do FTP de $Usuario" -AsSecureString
$cred = New-Object System.Net.NetworkCredential($Usuario, $senha)

function Send-Ftp([string]$Local, [string]$Remoto) {
  $req = [System.Net.FtpWebRequest]::Create("$Servidor/$Remoto")
  $req.Method = [System.Net.WebRequestMethods+Ftp]::UploadFile
  $req.Credentials = $cred
  $req.EnableSsl = $Ssl
  $req.UseBinary = $true
  $bytes = [System.IO.File]::ReadAllBytes($Local)
  $s = $req.GetRequestStream(); $s.Write($bytes, 0, $bytes.Length); $s.Close()
  $req.GetResponse().Close()
  Write-Host ("enviado  {0}  ({1:N0} KB)" -f $Remoto, ($bytes.Length / 1KB))
}

foreach ($f in 'index.html', 'og.png', 'robots.txt', '.htaccess') {
  Send-Ftp (Join-Path $dist $f) "$Pasta/$f"
}
Write-Host 'Pronto. Abra https://thoai.augustobrasil.com/'
