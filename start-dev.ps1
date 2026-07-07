# Start backend and frontend concurrently
# Usage: .\start-dev.ps1
Start-Process -FilePath dotnet -ArgumentList 'watch','run','--project','EmployeeLeaveM.csproj' -NoNewWindow
Start-Process -FilePath npm -ArgumentList 'start' -WorkingDirectory 'client' -NoNewWindow
Write-Host 'Started backend (dotnet watch run) and frontend (npm start) in separate processes.'
