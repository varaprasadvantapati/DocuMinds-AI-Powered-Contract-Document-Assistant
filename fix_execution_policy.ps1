# Run this script in a PowerShell window as Administrator to fix the 'npm' script error.
# This sets the execution policy for the current user to allow running local scripts.

Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser -Force
Write-Host "Execution policy updated successfully. You should now be able to run 'npm' commands." -ForegroundColor Green
