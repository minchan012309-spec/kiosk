# HTML 파일 옆에 같은 이름의 exe를 만듭니다. 추가 설치 없이 Windows 기본 컴파일러를 씁니다.
$ErrorActionPreference = "Stop"
$csc = @("Framework64", "Framework") |
  ForEach-Object { Join-Path $env:WINDIR "Microsoft.NET\$_\v4.0.30319\csc.exe" } |
  Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1
if (-not $csc) { Write-Host "Windows C# 컴파일러(csc.exe)를 찾지 못했습니다."; exit 1 }

# 화면 부품(Microsoft WebView2) DLL. 없으면 처음 한 번 NuGet에서 받습니다.
$version = "1.0.4402.50"
$dlls = "Microsoft.Web.WebView2.Core.dll", "Microsoft.Web.WebView2.WinForms.dll", "WebView2Loader.dll"
$lib = Join-Path $PSScriptRoot "lib"
if ($dlls | Where-Object { -not (Test-Path -LiteralPath (Join-Path $lib $_)) }) {
  [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
  $temp = Join-Path ([IO.Path]::GetTempPath()) "webview2-$version"
  New-Item -ItemType Directory -Force $temp, $lib | Out-Null
  Invoke-WebRequest -UseBasicParsing "https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/$version/microsoft.web.webview2.$version.nupkg" -OutFile "$temp\p.zip"
  Expand-Archive "$temp\p.zip" "$temp\x" -Force
  Copy-Item "$temp\x\lib\net462\Microsoft.Web.WebView2.Core.dll", "$temp\x\lib\net462\Microsoft.Web.WebView2.WinForms.dll", "$temp\x\runtimes\win-x64\native\WebView2Loader.dll", "$temp\x\LICENSE.txt" $lib
}

$pages = @($args | ForEach-Object { Get-Item -LiteralPath $_ })
if (-not $pages) {
  # 끌어다 놓지 않고 실행하면 이 폴더의 HTML을 모두 만듭니다.
  $pages = @(Get-ChildItem -LiteralPath $PSScriptRoot -File | Where-Object { $_.Extension -in ".html", ".htm" })
}
if (-not $pages) { Write-Host "HTML 파일을 이 폴더에 넣거나 bat 파일 위로 끌어다 놓으세요."; exit 1 }

$failed = 0
foreach ($page in $pages) {
  if ($page.Extension -notin ".html", ".htm") { Write-Host "건너뜀(HTML 아님): $($page.Name)"; continue }
  # 실행기는 .html 이름을 찾으므로 .htm 은 .html 사본을 만듭니다.
  if ($page.Extension -eq ".htm") { Copy-Item -LiteralPath $page.FullName ([IO.Path]::ChangeExtension($page.FullName, ".html")) -Force }
  $exe = [IO.Path]::ChangeExtension($page.FullName, ".exe")
  & $csc /nologo /target:winexe /platform:x64 /codepage:65001 /r:System.Windows.Forms.dll /r:System.Drawing.dll "/r:$lib\Microsoft.Web.WebView2.Core.dll" "/r:$lib\Microsoft.Web.WebView2.WinForms.dll" "/out:$exe" (Join-Path $PSScriptRoot "HtmlGame.cs")
  if ($LASTEXITCODE -eq 0) {
    # exe가 쓰는 DLL은 exe 옆에 있어야 합니다.
    if ($page.DirectoryName -ne $lib) { $dlls | ForEach-Object { Copy-Item -LiteralPath (Join-Path $lib $_) $page.DirectoryName -Force } }
    Write-Host "완료: $exe"
  } else { Write-Host "실패: $($page.Name)"; $failed++ }
}
exit $failed
