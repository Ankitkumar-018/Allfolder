# Check, Verify & Remove MySQL and Python

A complete guide to check if MySQL and Python are installed, verify they are working,
find where they are installed, check versions, and completely remove them.

---

## Table of Contents

1. [Check Python](#check-python)
   - [Is Python Installed?](#is-python-installed)
   - [Which Python Version?](#which-python-version)
   - [Where is Python Installed?](#where-is-python-installed)
   - [Check pip](#check-pip)
   - [List All Installed Python Packages](#list-all-installed-python-packages)
   - [Check Multiple Python Versions](#check-multiple-python-versions)
   - [Remove Python](#remove-python)

2. [Check MySQL](#check-mysql)
   - [Is MySQL Installed?](#is-mysql-installed)
   - [Which MySQL Version?](#which-mysql-version)
   - [Where is MySQL Installed?](#where-is-mysql-installed)
   - [Is MySQL Server Running?](#is-mysql-server-running)
   - [Check MySQL Port](#check-mysql-port)
   - [Check MySQL Data Folder](#check-mysql-data-folder)
   - [Login and Check Inside MySQL](#login-and-check-inside-mysql)
   - [Remove MySQL](#remove-mysql)

3. [Check Both at Once (Quick Script)](#check-both-at-once-quick-script)

4. [Summary Table](#summary-table)

---

---

# CHECK PYTHON

---

## Is Python Installed?

### macOS / Linux

Open **Terminal** and run:

```bash
python3 --version
```

**If installed**, you will see:
```
Python 3.12.0
```

**If NOT installed**, you will see:
```
command not found: python3
```

Also try:
```bash
python --version
```

> On macOS, `python` might point to Python 2 (old version) and `python3` points to Python 3.
> Always use `python3` on macOS.

---

### Windows

Open **Command Prompt** (press `Windows + R`, type `cmd`, press Enter) and run:

```cmd
python --version
```

**If installed**, you will see:
```
Python 3.12.0
```

**If NOT installed**, you will see:
```
'python' is not recognized as an internal or external command
```

Also try:
```cmd
python3 --version
py --version
```

---

## Which Python Version?

### macOS / Linux

```bash
# Short version
python3 --version

# Detailed version info
python3 -V

# Very detailed (shows build info)
python3 -c "import sys; print(sys.version)"
```

Example output:
```
3.12.0 (main, Oct 5 2023, 13:25:18) [Clang 14.0.0]
```

---

### Windows

```cmd
python --version
python -V
python -c "import sys; print(sys.version)"
```

---

## Where is Python Installed?

This tells you the exact folder path where Python lives on your system.

### macOS / Linux

```bash
# Find where the python3 command is located
which python3

# Find ALL python3 locations (if multiple versions)
which -a python3

# Even more detailed path info
type python3
```

Example output:
```
/opt/homebrew/bin/python3       ← Homebrew installed Python
/usr/bin/python3                ← macOS system Python
```

```bash
# Show the full real path (resolves symlinks)
realpath $(which python3)

# Or use this
ls -la $(which python3)
```

---

### Windows

```cmd
where python
where python3
```

Example output:
```
C:\Users\YourName\AppData\Local\Programs\Python\Python312\python.exe
```

Inside Python itself:
```cmd
python -c "import sys; print(sys.executable)"
```

This tells you the exact `.exe` file being used.

---

## Check pip

pip is Python's package manager. Check if it's installed:

### macOS / Linux

```bash
# Check pip version
pip3 --version

# See where pip is installed
which pip3

# Check pip for a specific python
python3 -m pip --version
```

Example output:
```
pip 24.0 from /opt/homebrew/lib/python3.12/site-packages/pip (python 3.12)
```

---

### Windows

```cmd
pip --version
pip3 --version
python -m pip --version
```

---

## List All Installed Python Packages

See every package/library installed in your Python environment:

### macOS / Linux

```bash
# List all installed packages
pip3 list

# List with version numbers
pip3 list --format=columns

# Search for a specific package (e.g., check if numpy is installed)
pip3 show numpy

# Check if a package exists
pip3 show pandas
pip3 show requests
pip3 show mysql-connector-python
```

Example output of `pip3 show numpy`:
```
Name: numpy
Version: 1.26.0
Location: /opt/homebrew/lib/python3.12/site-packages
```

If NOT installed:
```
WARNING: Package(s) not found: numpy
```

---

### Windows

```cmd
pip list
pip show numpy
pip show pandas
```

---

## Check Multiple Python Versions

### macOS (using pyenv)

```bash
# List all installed Python versions managed by pyenv
pyenv versions

# Check current active Python version
pyenv version
```

Example output:
```
  system
* 3.11.0 (set by /Users/yourname/.python-version)
  3.12.0
```

The `*` shows the currently active version.

```bash
# Check which version will run when you type python3
python3 --version

# Manually run a specific version
python3.11 --version
python3.12 --version
```

---

### Windows (using py launcher)

```cmd
# List all installed Python versions
py --list

# Run a specific version
py -3.11 --version
py -3.12 --version
```

---

## Check Python Install Location Details

### macOS / Linux

```bash
# Show Python's home directory and all key paths
python3 -c "import sys; print('\n'.join(sys.path))"

# Show where Python looks for packages (site-packages)
python3 -c "import site; print(site.getsitepackages())"

# Show user packages location
python3 -m site --user-site
```

---

### Windows

```cmd
python -c "import sys; print('\n'.join(sys.path))"
python -c "import site; print(site.getsitepackages())"
```

---

## Remove Python

### macOS — Homebrew Python

```bash
# Stop any running Python processes first
# Then uninstall
brew uninstall python3

# Also remove leftover files
brew autoremove
brew cleanup
```

Verify it's gone:
```bash
python3 --version
# Should say: command not found
```

---

### macOS — Official Installer Python

Run these one by one in Terminal:

```bash
# Remove Python framework
sudo rm -rf /Library/Frameworks/Python.framework/Versions/3.*

# Remove Python from Applications
sudo rm -rf /Applications/Python\ 3.*

# Remove Python from PATH in zsh
# Open the file and delete any Python-related lines
nano ~/.zshrc

# Remove symlinks
sudo rm /usr/local/bin/python3
sudo rm /usr/local/bin/pip3
```

---

### macOS — pyenv Python

```bash
# Uninstall a specific version
pyenv uninstall 3.12.0

# Uninstall pyenv itself
brew uninstall pyenv
rm -rf ~/.pyenv
```

---

### Windows — Official Installer

1. Open **Settings** → **Apps** → **Installed Apps**
2. Search for **Python**
3. Click the three dots → **Uninstall**
4. Follow the wizard

Or using Command Prompt:
```cmd
winget uninstall Python.Python.3.12
```

Verify it's gone:
```cmd
python --version
# Should say: 'python' is not recognized
```

---

### Windows — Remove Python from PATH after uninstall

1. Press `Windows + S`, search **Environment Variables**
2. Click **Edit the system environment variables**
3. Click **Environment Variables**
4. Under **System Variables**, click **Path** → **Edit**
5. Find and delete any line containing `Python`
6. Click OK

---

---

# CHECK MYSQL

---

## Is MySQL Installed?

### macOS

```bash
mysql --version
```

**If installed:**
```
mysql  Ver 8.0.35 for macos13.6 on arm64 (Homebrew)
```

**If NOT installed:**
```
command not found: mysql
```

Also check:
```bash
# Check if MySQL exists as a Homebrew package
brew list | grep mysql

# Check if MySQL binary exists
which mysql
ls /usr/local/bin/mysql
ls /opt/homebrew/bin/mysql
```

---

### Windows

```cmd
mysql --version
```

**If installed:**
```
mysql  Ver 8.0.35 for Win64 on x86_64 (MySQL Community Server - GPL)
```

**If NOT installed:**
```
'mysql' is not recognized as an internal or external command
```

Also check:
```cmd
# Check if MySQL service exists
sc query mysql80

# Check in Program Files
dir "C:\Program Files\MySQL"
```

---

## Which MySQL Version?

### macOS / Linux

```bash
# Quick version check (no login needed)
mysql --version

# Detailed version (need to login)
mysql -u root -p -e "SELECT VERSION();"

# Or after logging in
mysql -u root -p
```

Then inside MySQL:
```sql
SELECT VERSION();
SELECT @@version;
SELECT @@version_comment;
```

---

### Windows

```cmd
mysql --version
mysql -u root -p -e "SELECT VERSION();"
```

---

## Where is MySQL Installed?

### macOS

```bash
# Find the mysql binary location
which mysql

# Find all MySQL-related files
which -a mysql

# Homebrew install location
ls /opt/homebrew/opt/mysql/

# Show real path
realpath $(which mysql)
```

Common locations on macOS:
```
/opt/homebrew/bin/mysql          ← Homebrew (Apple Silicon Mac)
/usr/local/bin/mysql             ← Homebrew (Intel Mac)
/usr/local/mysql/bin/mysql       ← Official installer
```

```bash
# Find ALL mysql-related files on your system
sudo find / -name "mysql" -type f 2>/dev/null
```

---

### Windows

```cmd
where mysql
```

Common locations on Windows:
```
C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe
```

```cmd
# Check if MySQL folder exists
dir "C:\Program Files\MySQL"
dir "C:\ProgramData\MySQL"
```

---

## Is MySQL Server Running?

This checks if the MySQL process is actively running in the background.

### macOS — Homebrew

```bash
# Check via Homebrew services
brew services list | grep mysql

# Check running processes
ps aux | grep mysql

# Check if MySQL is listening on port 3306
lsof -i :3306
```

Example output of `brew services list`:
```
mysql  started  yourname ~/Library/LaunchAgents/homebrew.mxcl.mysql.plist
```

- `started` = MySQL is running
- `stopped` = MySQL is not running

---

### macOS — Official Installer

```bash
# Check MySQL server status
mysql.server status

# Check running processes
ps aux | grep mysqld
```

---

### Windows

```cmd
# Check MySQL service status
sc query mysql80

# Or using net command
net start | findstr /i mysql

# Check if MySQL is listening on port 3306
netstat -an | findstr 3306
```

Example output of `sc query mysql80`:
```
STATE: 4  RUNNING     ← MySQL is running
STATE: 1  STOPPED     ← MySQL is not running
```

---

## Check MySQL Port

MySQL uses port **3306** by default. Check if it's open and listening:

### macOS / Linux

```bash
# Check if port 3306 is being used
lsof -i :3306

# Or
netstat -an | grep 3306

# Or
ss -tlnp | grep 3306
```

Expected output when MySQL is running:
```
mysqld  1234  mysql  ...  TCP *:3306 (LISTEN)
```

Nothing = MySQL is not running on that port.

---

### Windows

```cmd
netstat -an | findstr 3306
```

Expected output:
```
TCP    0.0.0.0:3306    0.0.0.0:0    LISTENING
```

---

## Check MySQL Data Folder

This is where your actual database files are stored.

### macOS — Homebrew

```bash
# Default data directory
ls /opt/homebrew/var/mysql/

# See inside — each folder = one database
ls -la /opt/homebrew/var/mysql/
```

---

### macOS — Official Installer

```bash
ls /usr/local/mysql/data/
```

---

### Windows

```
C:\ProgramData\MySQL\MySQL Server 8.0\Data\
```

Open File Explorer and go to that path. Each folder = one database.

```cmd
dir "C:\ProgramData\MySQL\MySQL Server 8.0\Data"
```

---

## Check MySQL Config File

The config file controls MySQL settings (port, data dir, etc.)

### macOS — Homebrew

```bash
# Default config file location
cat /opt/homebrew/etc/my.cnf

# Or check where MySQL looks for config
mysql --help | grep "Default options"
```

---

### Windows

Config file is at:
```
C:\ProgramData\MySQL\MySQL Server 8.0\my.ini
```

```cmd
type "C:\ProgramData\MySQL\MySQL Server 8.0\my.ini"
```

---

## Login and Check Inside MySQL

Once you log in to MySQL, you can check everything from inside.

### Login

**macOS / Linux:**
```bash
mysql -u root -p
```

**Windows:**
```cmd
mysql -u root -p
```

Type your password and press Enter.

---

### Commands to Run Inside MySQL

```sql
-- Check MySQL version
SELECT VERSION();

-- Check current user
SELECT USER();

-- Check current date and time
SELECT NOW();

-- Show all databases on this server
SHOW DATABASES;

-- Show which database is currently selected
SELECT DATABASE();

-- Select a database
USE my_database;

-- Show all tables in current database
SHOW TABLES;

-- Show details of a table
DESCRIBE table_name;

-- Show all MySQL users
SELECT user, host FROM mysql.user;

-- Show MySQL server status
STATUS;

-- Show where data files are stored
SHOW VARIABLES LIKE 'datadir';

-- Show what port MySQL is on
SHOW VARIABLES LIKE 'port';

-- Show MySQL config file location
SHOW VARIABLES LIKE 'basedir';

-- Show all running processes
SHOW PROCESSLIST;

-- Exit MySQL
exit
```

---

## Check MySQL Error Log

If MySQL isn't working, check the error log:

### macOS — Homebrew

```bash
# Find and read the error log
cat /opt/homebrew/var/mysql/*.err

# Or tail (show last 50 lines)
tail -50 /opt/homebrew/var/mysql/*.err
```

---

### Windows

```
C:\ProgramData\MySQL\MySQL Server 8.0\Data\YOUR-PC-NAME.err
```

```cmd
type "C:\ProgramData\MySQL\MySQL Server 8.0\Data\YOUR-PC-NAME.err"
```

---

## Remove MySQL

### macOS — Homebrew

```bash
# Step 1: Stop MySQL
brew services stop mysql

# Step 2: Uninstall MySQL
brew uninstall mysql

# Step 3: Remove leftover data files
# WARNING: This deletes ALL your databases!
rm -rf /opt/homebrew/var/mysql

# Step 4: Remove config file
rm /opt/homebrew/etc/my.cnf

# Step 5: Clean up
brew autoremove
brew cleanup

# Verify it's gone
mysql --version
# Should say: command not found
```

---

### macOS — Official Installer

Run each line one at a time in Terminal:

```bash
# Stop MySQL
sudo mysql.server stop

# Remove MySQL files
sudo rm -rf /usr/local/mysql
sudo rm -rf /usr/local/mysql*
sudo rm -rf /Library/StartupItems/MySQLCOM
sudo rm -rf /Library/PreferencePanes/My*
sudo rm -rf /Library/Receipts/mysql*
sudo rm -rf /Library/Receipts/MySQL*
sudo rm -rf /var/db/receipts/com.mysql.*
sudo rm -rf /tmp/mysql.sock

# Remove from PATH
# Edit your ~/.zshrc and remove any MySQL lines
nano ~/.zshrc
```

Verify:
```bash
mysql --version
which mysql
# Both should return "not found"
```

---

### Windows

**Step 1:** Stop MySQL service

```cmd
net stop mysql80
```

**Step 2:** Uninstall via Settings

1. Open **Settings** → **Apps** → **Installed Apps**
2. Search for **MySQL**
3. Uninstall in this order:
   - MySQL Server 8.0
   - MySQL Workbench
   - MySQL Shell
   - MySQL Router
   - MySQL Connector
   - MySQL Installer

**Step 3:** Remove leftover files

> Warning: This deletes your databases permanently!

Delete these folders manually in File Explorer or via Command Prompt:
```cmd
rmdir /s /q "C:\Program Files\MySQL"
rmdir /s /q "C:\ProgramData\MySQL"
```

**Step 4:** Remove from PATH

1. Open **Environment Variables**
2. Edit **Path** under System Variables
3. Remove any line containing `MySQL`
4. Click OK

**Step 5:** Remove registry entries (optional, advanced)

Press `Windows + R`, type `regedit`, press Enter. Then delete:
```
HKEY_LOCAL_MACHINE\SOFTWARE\MySQL AB
HKEY_LOCAL_MACHINE\SOFTWARE\WOW6432Node\MySQL AB
```

Verify:
```cmd
mysql --version
sc query mysql80
# mysql: 'mysql' is not recognized
# sc: The specified service does not exist
```

---

---

# Check Both at Once (Quick Script)

Run this script to instantly check if Python and MySQL are installed on your system.

---

### macOS / Linux — Paste into Terminal

```bash
echo "=============================="
echo "   SYSTEM CHECK: Python & MySQL"
echo "=============================="
echo ""

echo "--- PYTHON ---"
if command -v python3 &>/dev/null; then
    echo "Python3     : INSTALLED"
    echo "Version     : $(python3 --version)"
    echo "Location    : $(which python3)"
else
    echo "Python3     : NOT INSTALLED"
fi

echo ""

if command -v pip3 &>/dev/null; then
    echo "pip3        : INSTALLED"
    echo "pip version : $(pip3 --version)"
else
    echo "pip3        : NOT INSTALLED"
fi

echo ""
echo "--- MYSQL ---"
if command -v mysql &>/dev/null; then
    echo "MySQL       : INSTALLED"
    echo "Version     : $(mysql --version)"
    echo "Location    : $(which mysql)"
else
    echo "MySQL       : NOT INSTALLED"
fi

echo ""

if pgrep -x "mysqld" > /dev/null; then
    echo "MySQL Server: RUNNING"
else
    echo "MySQL Server: NOT RUNNING"
fi

echo ""
echo "--- PORT CHECK ---"
if lsof -i :3306 &>/dev/null; then
    echo "Port 3306   : IN USE (MySQL is likely running)"
else
    echo "Port 3306   : FREE (MySQL is not running)"
fi

echo ""
echo "=============================="
echo "Check complete."
echo "=============================="
```

---

### Windows — Paste into Command Prompt

```cmd
@echo off
echo ==============================
echo    SYSTEM CHECK: Python and MySQL
echo ==============================
echo.

echo --- PYTHON ---
where python >nul 2>&1
if %errorlevel%==0 (
    echo Python      : INSTALLED
    python --version
    where python
) else (
    echo Python      : NOT INSTALLED
)

echo.
where pip >nul 2>&1
if %errorlevel%==0 (
    echo pip         : INSTALLED
    pip --version
) else (
    echo pip         : NOT INSTALLED
)

echo.
echo --- MYSQL ---
where mysql >nul 2>&1
if %errorlevel%==0 (
    echo MySQL       : INSTALLED
    mysql --version
    where mysql
) else (
    echo MySQL       : NOT INSTALLED
)

echo.
sc query mysql80 | findstr "RUNNING" >nul 2>&1
if %errorlevel%==0 (
    echo MySQL Server: RUNNING
) else (
    echo MySQL Server: STOPPED or NOT INSTALLED
)

echo.
echo --- PORT CHECK ---
netstat -an | findstr "3306" | findstr "LISTENING" >nul 2>&1
if %errorlevel%==0 (
    echo Port 3306   : IN USE (MySQL is likely running)
) else (
    echo Port 3306   : FREE (MySQL is not running)
)

echo.
echo ==============================
echo Check complete.
echo ==============================
```

**Example output (when both are installed and running):**
```
==============================
   SYSTEM CHECK: Python and MySQL
==============================

--- PYTHON ---
Python      : INSTALLED
Version     : Python 3.12.0
Location    : /opt/homebrew/bin/python3

pip3        : INSTALLED
pip version : pip 24.0 from ...

--- MYSQL ---
MySQL       : INSTALLED
Version     : mysql  Ver 8.0.35 ...
Location    : /opt/homebrew/bin/mysql

MySQL Server: RUNNING

--- PORT CHECK ---
Port 3306   : IN USE (MySQL is likely running)

==============================
Check complete.
==============================
```

---

---

# Summary Table

## Python Check Commands

| What to Check | macOS / Linux | Windows |
|---------------|--------------|---------|
| Is it installed? | `python3 --version` | `python --version` |
| Where is it? | `which python3` | `where python` |
| All locations | `which -a python3` | `where python` |
| Exact file path | `python3 -c "import sys; print(sys.executable)"` | `python -c "import sys; print(sys.executable)"` |
| Check pip | `pip3 --version` | `pip --version` |
| List packages | `pip3 list` | `pip list` |
| Check one package | `pip3 show numpy` | `pip show numpy` |
| All versions (pyenv) | `pyenv versions` | `py --list` |
| Uninstall (Homebrew) | `brew uninstall python3` | — |
| Uninstall (Windows) | — | Settings → Apps → Uninstall |

---

## MySQL Check Commands

| What to Check | macOS / Linux | Windows |
|---------------|--------------|---------|
| Is it installed? | `mysql --version` | `mysql --version` |
| Where is it? | `which mysql` | `where mysql` |
| Is server running? | `brew services list \| grep mysql` | `sc query mysql80` |
| Check port 3306 | `lsof -i :3306` | `netstat -an \| findstr 3306` |
| View data folder | `ls /opt/homebrew/var/mysql/` | `dir "C:\ProgramData\MySQL\..."` |
| View error log | `tail -50 /opt/homebrew/var/mysql/*.err` | Open `.err` file in Data folder |
| Login to MySQL | `mysql -u root -p` | `mysql -u root -p` |
| Start MySQL | `brew services start mysql` | `net start mysql80` |
| Stop MySQL | `brew services stop mysql` | `net stop mysql80` |
| Restart MySQL | `brew services restart mysql` | `net stop mysql80 && net start mysql80` |
| Uninstall (Homebrew) | `brew uninstall mysql` | — |
| Uninstall (Windows) | — | Settings → Apps → Uninstall |

---

*Use this file as your go-to reference whenever you need to check, diagnose, or clean up Python and MySQL on your system.*
