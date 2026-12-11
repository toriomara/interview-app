$d = 'C:\Users\midlv\.gemini\antigravity\scratch\interview-app'
New-Item -ItemType Directory -Force "$d\raw" | Out-Null
$files = curl.exe -s https://api.github.com/repos/YauhenKavalchuk/interview-questions/contents/questions | ConvertFrom-Json
foreach ($f in $files) { curl.exe -s -o "$d\raw\$($f.name)" $f.download_url }
Get-ChildItem "$d\raw" | ForEach-Object {
  $n = (Select-String -Path $_.FullName -Pattern '^- \[').Count
  "$($_.Name) $n"
}
