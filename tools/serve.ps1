# Tiny local web server for testing the game:  powershell -File tools/serve.ps1 <folder> <port>
param([string]$root,[int]$port=8766)
$root=[IO.Path]::GetFullPath($root)
$l=New-Object Net.HttpListener; $l.Prefixes.Add("http://127.0.0.1:$port/"); $l.Start(); "serving $root on $port"
$types=@{'.html'='text/html; charset=utf-8';'.js'='text/javascript';'.png'='image/png';'.webmanifest'='application/manifest+json';'.json'='application/json';'.md'='text/plain'}
while($l.IsListening){$c=$l.GetContext();$p=[Uri]::UnescapeDataString($c.Request.Url.AbsolutePath.TrimStart('/'));if($p -eq ''){$p='index.html'}
 $full=[IO.Path]::GetFullPath((Join-Path $root $p))
 $c.Response.Headers.Add('Cache-Control','no-store')
 if($full.StartsWith($root) -and (Test-Path $full -PathType Leaf)){$b=[IO.File]::ReadAllBytes($full);$e=[IO.Path]::GetExtension($full);$c.Response.ContentType=$types[$e];$c.Response.OutputStream.Write($b,0,$b.Length)}else{$c.Response.StatusCode=404}
 $c.Response.Close()}
