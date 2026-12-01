#requires -Version 7.4
[CmdletBinding()]
param(
    [Parameter(Mandatory)][string]$Destination,
    [string]$BackupService = 'climacta_backup',
    [string]$StorageRemote = 'supabase-private',
    [string[]]$ObjectPrefix = @(),
    [string]$RestoreToc,
    [switch]$Execute
)
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
$repo = Split-Path -Parent $PSScriptRoot
$dir = [IO.Path]::GetFullPath($Destination)
foreach ($prefix in $ObjectPrefix) {
    if ($prefix -notmatch '^[A-Za-z0-9_.-]+(?:/[A-Za-z0-9_.-]+)*/$' -or
        ($prefix.Split('/') | Where-Object { $_ -in @('.', '..') })) { throw 'Préfixe invalide.' }
}
if ($BackupService -notmatch '^[A-Za-z0-9_-]+$' -or $StorageRemote -notmatch '^[A-Za-z0-9_-]+$') {
    throw 'Nom de service ou de profil invalide.'
}
if ($RestoreToc -and $BackupService -eq 'climacta_restore_isolated') { throw 'Les services doivent être distincts.' }
[pscustomobject]@{
    Simulation = !$Execute; Destination = $dir; Service = $BackupService
    Remote = $StorageRemote; Prefixes = $ObjectPrefix
    RestorePostgres = [bool]$RestoreToc; Suppression = $false
} | ConvertTo-Json
if (!$Execute) { return }
if (Test-Path -LiteralPath $dir) { throw 'Choisir un nouveau répertoire sur le volume chiffré.' }
if ($RestoreToc) { $RestoreToc = (Resolve-Path -LiteralPath $RestoreToc).Path }
$env:PYTHONUTF8 = '1'
New-Item -ItemType Directory -Path "$dir/objects", "$dir/restored" | Out-Null
pg_dump "--dbname=service=$BackupService" --format=custom --exclude-schema=vault --exclude-schema=net --exclude-table-data=cron.job --exclude-table-data=cron.job_run_details "--file=$dir/postgres.dump"
pg_restore --list "$dir/postgres.dump" | Set-Content -Encoding utf8 "$dir/postgres-toc.txt"
git -C $repo bundle create "$dir/source.bundle" --all
$inventorySql = Join-Path $repo 'scripts/opti02_inventory.sql'
$objectsTool = Join-Path $repo 'scripts/opti01_objects.py'
psql "service=$BackupService" -X -qAt -v ON_ERROR_STOP=1 -f $inventorySql -o "$dir/inventory-before.ndjson"
psql "service=$BackupService" -X --csv -v ON_ERROR_STOP=1 -c 'SELECT jobname,schedule,active FROM cron.job ORDER BY jobid' -o "$dir/cron-schedules.csv"
function Select-Objects([string]$Path) {
    Get-Content -LiteralPath $Path | Where-Object {
        if (!$ObjectPrefix.Count) { return $true }
        $key = ($_ | ConvertFrom-Json).key
        foreach ($prefix in $ObjectPrefix) { if ($key.StartsWith($prefix, [StringComparison]::Ordinal)) { return $true } }
        return $false
    }
}
Select-Objects "$dir/inventory-before.ndjson" | Set-Content -Encoding utf8 "$dir/selected.ndjson"
python $objectsTool keys "$dir/selected.ndjson" | Set-Content -Encoding utf8 "$dir/keys.txt"
rclone copy "${StorageRemote}:pra-climate-archives" "$dir/objects" --files-from-raw "$dir/keys.txt" --immutable --transfers 2 --checkers 2
psql "service=$BackupService" -X -qAt -v ON_ERROR_STOP=1 -f $inventorySql -o "$dir/inventory-after.ndjson"
Select-Objects "$dir/inventory-after.ndjson" | Set-Content -Encoding utf8 "$dir/selected-after.ndjson"
if ((Get-FileHash "$dir/selected.ndjson").Hash -ne (Get-FileHash "$dir/selected-after.ndjson").Hash) {
    throw 'Les objets sélectionnés ont changé entre les deux relevés. Sauvegarde non scellée.'
}
python $objectsTool seal "$dir/selected.ndjson" "$dir/objects" | Set-Content -Encoding utf8 "$dir/objects.sha256.ndjson"
rclone copy "$dir/objects" "$dir/restored" --files-from-raw "$dir/keys.txt" --immutable
python $objectsTool verify "$dir/objects.sha256.ndjson" "$dir/restored"
if ($RestoreToc) {
    pg_restore --dbname='service=climacta_restore_isolated' --exit-on-error --single-transaction "--use-list=$RestoreToc" "$dir/postgres.dump"
}
Get-ChildItem -LiteralPath $dir -File | Sort-Object Name | ForEach-Object {
    '{0}  {1}' -f (Get-FileHash $_.FullName -Algorithm SHA256).Hash.ToLowerInvariant(), $_.Name
} | Set-Content -Encoding utf8 "$dir/SHA256SUMS"
