param([string]$MakeNSIS='makensis.exe',[switch]$AppOnly)
$ErrorActionPreference = 'Stop'
Push-Location $PSScriptRoot
try {
 New-Item dist -ItemType Directory -Force | Out-Null
 Copy-Item vendor\*.dll,vendor\*.txt dist -Force
 & "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /target:winexe /platform:x64 /codepage:65001 /out:dist\FIT.exe /win32icon:src\FIT.ico /win32manifest:src\FIT.manifest /resource:src\index.html,ui /resource:src\pc.js,pcjs /resource:src\pc.css,pccss /resource:src\languages.js,i18n /r:System.Net.Http.dll /r:System.Web.Extensions.dll /r:vendor\Microsoft.Web.WebView2.Core.dll /r:vendor\Microsoft.Web.WebView2.WinForms.dll /r:System.Management.dll src\FIT.cs src\PC.cs src\Discovery.cs
 if($LASTEXITCODE){throw 'Compilation failed'}
 if(!$AppOnly){
  & $MakeNSIS /INPUTCHARSET UTF8 /V2 installer\FIT.nsi
  if($LASTEXITCODE){throw 'Installer build failed'}
  $hash=Get-FileHash dist\FIT-Setup-2.2.0-x64.exe -Algorithm SHA256
  ($hash.Hash.ToLower()+'  FIT-Setup-2.2.0-x64.exe')|Set-Content dist\SHA256SUMS.txt -Encoding ascii
 }
}finally{Pop-Location}
