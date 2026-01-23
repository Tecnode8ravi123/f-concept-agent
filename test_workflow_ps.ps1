$types = @("concept_generation", "concept-generation", "concept", "engineering_project")
foreach ($type in $types) {
    try {
        $body = @{
            workflow_type = $type
            initial_state = $null
        } | ConvertTo-Json
        
        $response = Invoke-RestMethod -Uri "http://localhost:8000/api/sessions/" -Method Post -ContentType "application/json" -Body $body -ErrorAction Stop
        Write-Host "SUCCESS: '$type' worked!"
        Write-Host ($response | ConvertTo-Json -Depth 5)
    } catch {
        Write-Host "FAILED: '$type'"
        Write-Host $_.Exception.Message
        if ($_.Exception.Response) {
             $reader = New-Object System.IO.StreamReader $_.Exception.Response.GetResponseStream()
             $errBody = $reader.ReadToEnd()
             Write-Host "Response Body: $errBody"
        }
    }
    Write-Host "--------------------------------"
}
