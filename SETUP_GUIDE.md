# Smart Campus GIS Project - Setup Guide

## Prerequisites
Before running the application code, you need to set up the two databases. This is the most critical part of the project.

### 1. MongoDB Setup (NoSQL)
MongoDB will store unstructured data like **Events** and **Student Comments**.

1.  **Download & Install**:
    *   Go to [MongoDB Community Server Download](https://www.mongodb.com/try/download/community).
    *   Download the MSI installer for Windows.
    *   Run the installer. **Important**: Select "Run MongoDB as a Service" during installation.
    *   Install **MongoDB Compass** (usually a checkbox in the installer) to view your data easily.
2.  **Verify**:
    *   Open MongoDB Compass and connect to `mongodb://localhost:27017`.
    *   If it connects, you are ready.

### 2. Oracle Database Setup (Spatial SQL)
Oracle will store structured geospatial data (Buildings, Zones) using its Spatial features.

**Option A: Oracle Database Express Edition (XE) - Recommended for Local**
1.  **Download**:
    *   Go to [Oracle Database XE Downloads](https://www.oracle.com/database/technologies/xe-downloads.html).
    *   Download "Oracle Database 21c Express Edition for Windows x64".
2.  **Install**:
    *   Unzip and run `setup.exe`.
    *   **CRITICAL**: You will be asked to set a password for the `SYS` and `SYSTEM` accounts. **Remember this password!** (e.g., `Admin123`).
    *   Finish the installation.
3.  **Unlock the HR User (Optional but good practice)** or create a new user:
    *   Open a command prompt (cmd) as Administrator.
    *   Run: `sqlplus sys/Admin123@//localhost:1521/XEPDB1 as sysdba` (Replace `Admin123` with your password).
    *   Run the following SQL to create a project user:
        ```sql
        CREATE USER campus_admin IDENTIFIED BY CampusPass123;
        GRANT CONNECT, RESOURCE TO campus_admin;
        GRANT UNLIMITED TABLESPACE TO campus_admin;
        GRANT CREATE VIEW TO campus_admin;
        ```

### 3. Oracle Instant Client (Required for Node.js)
Node.js needs a specific library to talk to Oracle.

1.  Download [Oracle Instant Client Basic](https://www.oracle.com/database/technologies/instant-client/winx64-64-downloads.html).
2.  Extract the zip file to a folder (e.g., `C:\oracle\instantclient_21_13`).
3.  Add this folder to your Windows **PATH** environment variable:
    *   Search "Edit the system environment variables" -> Environment Variables.
    *   Under "System variables", find `Path` -> Edit -> New -> Paste the path.

---

## Next Steps
Once these are installed, I will provide the SQL scripts to create the spatial data and the Node.js code to connect to them.
