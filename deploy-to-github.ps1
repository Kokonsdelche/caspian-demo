# Run after: gh auth login -h github.com -p https -w
Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

gh auth status | Out-Null

git branch -M main
$repoName = "caspian-demo"
if (git remote get-url origin 2>$null) {
  git push -u origin main
} else {
  gh repo create $repoName --public --source=. --remote=origin --push
}

Write-Host ""
Write-Host "Repo ready. Next: Render Dashboard -> New -> Web Service (or Blueprint)"
Write-Host "Connect this GitHub repo, branch main, Free plan."
Write-Host "Shop URL will be: https://YOUR-SERVICE.onrender.com/pt"