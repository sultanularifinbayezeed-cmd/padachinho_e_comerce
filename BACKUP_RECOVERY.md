# Padachinho E-Commerce Database Backup & Disaster Recovery Guide

This document outlines the standard operating procedures (SOP) for automated backups, point-in-time recovery, local file backup, and disaster restoration for the Padachinho platform.

---

## 1. MongoDB Atlas Automated Backups (Recommended for Production)

If running on MongoDB Atlas:
1. **Continuous Cloud Backups**:
   - Navigate to your Atlas Cluster > **Backup** tab.
   - Enable **Continuous Cloud Backups**.
   - Set the Snapshot schedule:
     - **Hourly snapshots** retained for 2 days.
     - **Daily snapshots** retained for 30 days.
     - **Weekly snapshots** retained for 90 days.
2. **Point-in-Time Recovery (PITR)**:
   - Atlas PITR allows rolling back cluster state to any specific minute within the retention window in the event of accidental mass data modification.

---

## 2. Automated Scheduled Backups via `mongodump`

For self-hosted or dedicated deployments, use standard `mongodump` with encrypted archive storage:

### Daily Backup Script (Bash / Linux)
```bash
#!/bin/bash
set -euo pipefail

# 1. Environment variables (read from platform secret manager, never hardcoded)
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_DIR="/var/backups/padachinho"
ARCHIVE_NAME="padachinho_backup_${TIMESTAMP}.gz"

mkdir -p "${BACKUP_DIR}"

# 2. Execute encrypted dump
mongodump --uri="${MONGODB_URI}" --archive="${BACKUP_DIR}/${ARCHIVE_NAME}" --gzip

# 3. Retain last 14 days of backups locally
find "${BACKUP_DIR}" -type f -name "padachinho_backup_*.gz" -mtime +14 -exec rm {} +

echo "Backup ${ARCHIVE_NAME} completed successfully."
```

### Windows PowerShell Backup Script
```powershell
$Timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$BackupFolder = "C:\Backups\padachinho"
$ArchiveFile = "$BackupFolder\padachinho_backup_$Timestamp.gz"

if (!(Test-Path -Path $BackupFolder)) {
    New-Item -ItemType Directory -Path $BackupFolder | Out-Null
}

mongodump --uri="$env:MONGODB_URI" --archive="$ArchiveFile" --gzip
Write-Host "Database backup saved to $ArchiveFile"
```

---

## 3. Local JSON Data Store Backup (Development / Fallback)

When running in offline / fallback mode without MongoDB Atlas:
- All product records, customer profiles, order history, and reviews are stored in the `/data` folder:
  - `data/products.json`
  - `data/customers.json`
  - `data/orders.json`
  - `data/reviews.json`
  - `data/admin-users.json`
  - `data/audit-logs.json`
- Persistent image uploads are in `/public/uploads`.
- To create a full point-in-time snapshot:
  ```powershell
  Compress-Archive -Path .\data, .\public\uploads -DestinationPath "backup_$(Get-Date -Format yyyyMMdd_HHmmss).zip"
  ```

---

## 4. Disaster Recovery & Restoration Procedure

To restore data from an archive into a safe environment:

1. **Verify Archive Integrity**:
   Confirm the backup file size and hash.
2. **Dry Run / Staging Restoration**:
   Always test restoration on a staging cluster or local database first:
   ```bash
   mongorestore --uri="mongodb://localhost:27017/padachinho_restore_test" --archive="/path/to/archive.gz" --gzip --drop
   ```
3. **Production Restoration**:
   To restore directly into the production cluster:
   ```bash
   mongorestore --uri="${MONGODB_URI}" --archive="/path/to/archive.gz" --gzip --drop
   ```
4. **Post-Restoration Verification**:
   - Query `/api/products` to verify catalog count.
   - Verify index integrity (`ProductModel.ensureIndexes()`).
   - Confirm active admin authentication via `/admin`.
