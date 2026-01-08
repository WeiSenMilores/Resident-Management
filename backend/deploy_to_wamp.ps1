$source = "$PSScriptRoot"
$possible_paths = @("C:\wamp64\www", "C:\wamp\www")

foreach ($www in $possible_paths) {
    if (Test-Path $www) {
        $dest = Join-Path $www "tm_api"
        Write-Host "Found WampServer at $www. Deploying to $dest..."
        
        if (!(Test-Path $dest)) {
            New-Item -ItemType Directory -Path $dest -Force | Out-Null
        }
        
        Copy-Item -Path "$source\*" -Destination $dest -Recurse -Force
        
        Write-Host "Deployment complete."
        exit 0
    }
}

Write-Error "Could not find WampServer installation in standard paths (C:\wamp64\www or C:\wamp\www)."
exit 1
