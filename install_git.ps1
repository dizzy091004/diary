$url = "https://github.com/git-for-windows/git/releases/download/v2.45.2.windows.1/Git-2.45.2-64-bit.exe"
$out = "git-setup.exe"
Write-Host "Downloading Git..."
Invoke-WebRequest -Uri $url -OutFile $out
Write-Host "Installing Git (Silent)..."
Start-Process -FilePath $out -ArgumentList "/VERYSILENT", "/NORESTART" -Wait
Write-Host "Removing installer..."
Remove-Item $out
Write-Host "Git Installation Finished!"
