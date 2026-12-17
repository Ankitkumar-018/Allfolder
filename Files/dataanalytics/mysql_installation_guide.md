# MySQL Installation Guide

A complete beginner-friendly guide to installing MySQL on macOS and Windows.

---

## What is MySQL?

MySQL is a popular **database management system** used to store, organize, and retrieve data.
It is used in websites, applications, and data projects worldwide.

Before installing, you need two things:
- **MySQL Server** — the actual database engine that stores your data
- **MySQL Workbench** — a visual tool (GUI) to interact with your database easily

---

## Table of Contents

1. [macOS Installation](#macos-installation)
   - [Option 1: Homebrew (Recommended)](#option-1-homebrew-recommended)
   - [Option 2: Official DMG Installer](#option-2-official-dmg-installer)
2. [Windows Installation](#windows-installation)
   - [Option 1: MySQL Installer (Recommended)](#option-1-mysql-installer-recommended)
   - [Option 2: ZIP Archive (Advanced)](#option-2-zip-archive-advanced)
3. [Verify MySQL is Working](#verify-mysql-is-working)
4. [First Time Setup](#first-time-setup)
5. [MySQL Workbench Setup](#mysql-workbench-setup)
6. [Start and Stop MySQL](#start-and-stop-mysql)
7. [Uninstall MySQL](#uninstall-mysql)
8. [Common Issues & Fixes](#common-issues--fixes)
9. [Basic MySQL Commands](#basic-mysql-commands)
10. [Quick Reference](#quick-reference)

---

## macOS Installation

---

### Option 1: Homebrew (Recommended)

Homebrew is a package manager for macOS. It is the easiest and cleanest way to install MySQL.

---

#### Step 1 — Install Homebrew (if not already installed)

Open your **Terminal** (Press `Cmd + Space`, type `Terminal`, press Enter) and run:

```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

Wait for it to finish. It may ask for your Mac password — type it and press Enter (you won't see the characters, that's normal).

Check Homebrew is installed:

```bash
brew --version
```

You should see something like `Homebrew 4.x.x`.

---

#### Step 2 — Install MySQL

```bash
brew install mysql
```

This downloads and installs MySQL automatically. Wait for it to complete.

---

#### Step 3 — Start MySQL

```bash
brew services start mysql
```

This starts MySQL in the background every time your Mac starts up.

To start it only once (without auto-start on boot):

```bash
mysql.server start
```

---

#### Step 4 — Secure Your MySQL Installation

Run this command to set a root password and secure the setup:

```bash
mysql_secure_installation
```

It will ask you a series of questions. Here is what to answer:

```
Would you like to setup VALIDATE PASSWORD component? → Type: n (then press Enter)

Please set the password for root here.
New password: → Type your desired password (remember it!)
Re-enter new password: → Type same password again

Remove anonymous users? → Type: y
Disallow root login remotely? → Type: y
Remove test database and access to it? → Type: y
Reload privilege tables now? → Type: y
```

---

#### Step 5 — Login to MySQL

```bash
mysql -u root -p
```

- `-u root` means login as the root (admin) user
- `-p` means you will be prompted for the password

Type your password and press Enter. You should see:

```
Welcome to the MySQL monitor. Commands end with ; or \g.
mysql>
```

You are now inside MySQL! Type `exit` to leave.

---

### Option 2: Official DMG Installer

Use this if you prefer a graphical installer instead of Terminal.

#### Step 1 — Download MySQL

1. Go to [https://dev.mysql.com/downloads/mysql/](https://dev.mysql.com/downloads/mysql/)
2. Under **Select Operating System**, choose **macOS**
3. Download the **DMG Archive** (the file ending in `.dmg`)
4. You may be asked to log in or sign up — click **No thanks, just start my download**

---

#### Step 2 — Install MySQL

1. Open the downloaded `.dmg` file
2. Double-click the `.pkg` file inside it
3. Follow the installer:
   - Click **Continue** → **Continue** → **Agree** → **Install**
   - Enter your Mac password when asked
4. During installation, a popup will appear showing a **temporary root password** — **copy and save this password immediately**, you will need it

---

#### Step 3 — Start MySQL from System Preferences

1. Open **System Settings** (or System Preferences on older macOS)
2. Scroll down and click **MySQL**
3. Click **Start MySQL Server**

---

#### Step 4 — Change the Temporary Password

Open Terminal and run:

```bash
mysql -u root -p
```

Enter the temporary password you saved earlier. Then run this SQL command to change it:

```sql
ALTER USER 'root'@'localhost' IDENTIFIED BY 'YourNewPassword';
```

Replace `YourNewPassword` with your own password. Then type:

```sql
exit
```

---

## Windows Installation

---

### Option 1: MySQL Installer (Recommended)

This is the easiest way on Windows. The MySQL Installer handles everything for you.

---

#### Step 1 — Download MySQL Installer

1. Go to [https://dev.mysql.com/downloads/installer/](https://dev.mysql.com/downloads/installer/)
2. You will see two options:
   - **mysql-installer-web-community** (smaller file, downloads during install) ← Choose this
   - **mysql-installer-community** (larger full offline file)
3. Click **Download**
4. Click **No thanks, just start my download**

---

#### Step 2 — Run the Installer

1. Open the downloaded `.exe` file
2. If Windows asks "Do you want to allow this app to make changes?" → Click **Yes**
3. The MySQL Installer will open

---

#### Step 3 — Choose Setup Type

You will see these options:

| Option | What it installs |
|--------|-----------------|
| Developer Default | MySQL Server + Workbench + tools (Recommended) |
| Server Only | Just the MySQL Server |
| Client Only | Just client tools |
| Full | Everything |
| Custom | You choose what to install |

**Select "Developer Default"** and click **Next**.

---

#### Step 4 — Check Requirements

The installer will check for required software. If something is missing:
- Click **Execute** to install missing requirements automatically
- Wait for them to install, then click **Next**

---

#### Step 5 — Install Products

- Click **Execute** to start downloading and installing MySQL
- Wait for all items to show a green checkmark
- Click **Next**

---

#### Step 6 — Configure MySQL Server

Click **Next** on the **Product Configuration** screen. Then:

**High Availability:**
- Select **Standalone MySQL Server** → Click **Next**

**Type and Networking:**
- Config Type: **Development Computer**
- Port: **3306** (leave as default)
- Click **Next**

**Authentication Method:**
- Select **Use Strong Password Encryption** (recommended)
- Click **Next**

**Accounts and Roles:**
- Set a **Root Password** — type and confirm your password
- **Write this password down** — you will need it every time you use MySQL
- You can optionally add more users by clicking **Add User**
- Click **Next**

**Windows Service:**
- Leave everything as default (MySQL will run as a Windows service automatically)
- Make sure **Start the MySQL Server at System Startup** is checked
- Click **Next**

**Apply Configuration:**
- Click **Execute** — MySQL will now be configured
- Wait for all steps to show green checkmarks
- Click **Finish**

---

#### Step 7 — Complete Installation

- Click **Next** on remaining screens
- Click **Finish** on the last screen

MySQL Server and MySQL Workbench are now installed!

---

#### Step 8 — Add MySQL to System PATH (Important!)

This lets you use the `mysql` command from any Command Prompt window.

1. Press `Windows Key + S`, search for **"Environment Variables"**
2. Click **"Edit the system environment variables"**
3. Click **"Environment Variables..."** button
4. Under **System Variables**, find and click **Path** → click **Edit**
5. Click **New** and add this path:

```
C:\Program Files\MySQL\MySQL Server 8.0\bin
```

> Note: Replace `8.0` with your installed version number if different.

6. Click **OK** → **OK** → **OK**
7. Close and reopen Command Prompt

---

#### Step 9 — Login to MySQL

Open **Command Prompt** (press `Windows + R`, type `cmd`, press Enter) and run:

```cmd
mysql -u root -p
```

Type your root password and press Enter. You should see:

```
Welcome to the MySQL monitor. Commands end with ; or \g.
mysql>
```

You are now inside MySQL! Type `exit` to leave.

---

### Option 2: ZIP Archive (Advanced)

This is for advanced users who want a portable MySQL without an installer.

#### Step 1 — Download ZIP

1. Go to [https://dev.mysql.com/downloads/mysql/](https://dev.mysql.com/downloads/mysql/)
2. Select **Windows** → Download the **ZIP Archive**

#### Step 2 — Extract

Extract the ZIP to a folder like `C:\mysql`

#### Step 3 — Create Configuration File

Create a file called `my.ini` inside `C:\mysql` with this content:

```ini
[mysqld]
basedir=C:/mysql
datadir=C:/mysql/data
port=3306
```

#### Step 4 — Initialize and Install as Service

Open Command Prompt **as Administrator** and run:

```cmd
C:\mysql\bin\mysqld --initialize --console
C:\mysql\bin\mysqld --install
net start mysql
```

---

## Verify MySQL is Working

After installation on either platform, verify MySQL is running:

**macOS:**

```bash
mysql --version
mysql.server status
```

**Windows:**

```cmd
mysql --version
```

Expected output:

```
mysql  Ver 8.x.xx for ... (MySQL Community Server - GPL)
```

---

## First Time Setup

After logging in to MySQL for the first time, run these commands to get started:

```sql
-- Check MySQL version
SELECT VERSION();

-- Show all databases
SHOW DATABASES;

-- Create your first database
CREATE DATABASE my_first_db;

-- Use the database
USE my_first_db;

-- Create a simple table
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    email VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert some data
INSERT INTO users (name, email) VALUES ('Alice', 'alice@example.com');
INSERT INTO users (name, email) VALUES ('Bob', 'bob@example.com');

-- View the data
SELECT * FROM users;
```

---

## MySQL Workbench Setup

MySQL Workbench is a free visual tool to manage your databases without typing commands.

### Install MySQL Workbench

**macOS:**

```bash
brew install --cask mysqlworkbench
```

Or download from [https://dev.mysql.com/downloads/workbench/](https://dev.mysql.com/downloads/workbench/)

**Windows:**

MySQL Workbench is already installed if you chose **Developer Default** in the installer.
If not, download it from [https://dev.mysql.com/downloads/workbench/](https://dev.mysql.com/downloads/workbench/)

---

### Connect to MySQL in Workbench

1. Open **MySQL Workbench**
2. You will see a box under **MySQL Connections** — click the **+** icon to add a new connection
3. Fill in the details:
   - **Connection Name:** My Local Database (or any name)
   - **Hostname:** 127.0.0.1
   - **Port:** 3306
   - **Username:** root
4. Click **Store in Vault** and enter your root password
5. Click **Test Connection** — you should see "Successfully made the MySQL connection"
6. Click **OK**
7. Double-click the connection to open it

You can now create databases, run queries, and view tables visually!

---

## Start and Stop MySQL

### macOS

```bash
# Start MySQL (and auto-start on boot)
brew services start mysql

# Stop MySQL
brew services stop mysql

# Restart MySQL
brew services restart mysql

# Check status
brew services info mysql

# Start without auto-start on boot
mysql.server start

# Stop (one-time start)
mysql.server stop
```

---

### Windows

**Using Command Prompt (as Administrator):**

```cmd
# Start MySQL
net start mysql80

# Stop MySQL
net stop mysql80

# Restart
net stop mysql80 && net start mysql80
```

> Note: `mysql80` is the service name. It may be `mysql` on some systems. Check with:
> ```cmd
> services.msc
> ```
> Look for MySQL in the list.

**Using Services GUI:**
1. Press `Windows + R`, type `services.msc`, press Enter
2. Find **MySQL80** in the list
3. Right-click → **Start** / **Stop** / **Restart**

---

## Uninstall MySQL

### macOS — Homebrew

```bash
# Stop MySQL first
brew services stop mysql

# Uninstall
brew uninstall mysql

# Remove leftover data files (optional — this deletes all your databases!)
rm -rf /usr/local/var/mysql
rm -rf /opt/homebrew/var/mysql
```

---

### macOS — Official Installer

Open Terminal and run each line one at a time:

```bash
sudo rm /usr/local/mysql
sudo rm -rf /usr/local/mysql*
sudo rm -rf /Library/StartupItems/MySQLCOM
sudo rm -rf /Library/PreferencePanes/My*
sudo rm -rf /Library/Receipts/mysql*
sudo rm -rf /Library/Receipts/MySQL*
sudo rm -rf /var/db/receipts/com.mysql.*
```

Then remove from System Settings → MySQL panel (if present).

---

### Windows

1. Open **Control Panel** → **Programs** → **Uninstall a Program**
2. Find all MySQL entries (MySQL Server, MySQL Workbench, MySQL Installer, etc.)
3. Right-click each → **Uninstall**
4. Follow the uninstall wizard

**Remove leftover data (optional — deletes all your databases!):**

```
Delete: C:\ProgramData\MySQL
Delete: C:\Program Files\MySQL
```

> Warning: The `C:\ProgramData\MySQL` folder contains your actual database files. Only delete if you are sure you don't need the data.

---

## Common Issues & Fixes

---

### `mysql: command not found` (macOS)

MySQL is not in your PATH. Fix it by adding to `~/.zshrc`:

```bash
echo 'export PATH="/opt/homebrew/opt/mysql/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
```

---

### `mysql` is not recognized (Windows)

MySQL bin folder is not in PATH. Follow [Step 8 above](#step-8--add-mysql-to-system-path-important) to add it.

---

### Can't connect — Access Denied for root

You forgot the password or set it incorrectly. Reset it:

**macOS:**

```bash
brew services stop mysql
mysqld_safe --skip-grant-tables &
mysql -u root
```

Inside MySQL:

```sql
FLUSH PRIVILEGES;
ALTER USER 'root'@'localhost' IDENTIFIED BY 'NewPassword';
exit
```

Then:

```bash
brew services start mysql
```

**Windows:**

1. Stop MySQL service: `net stop mysql80`
2. Open Command Prompt as Administrator and run:

```cmd
mysqld --skip-grant-tables --skip-networking
```

3. Open a new Command Prompt and run `mysql -u root`
4. Inside MySQL:

```sql
FLUSH PRIVILEGES;
ALTER USER 'root'@'localhost' IDENTIFIED BY 'NewPassword';
exit
```

5. Stop mysqld and restart the service normally.

---

### Port 3306 Already in Use

Another process is using port 3306.

**macOS:**

```bash
sudo lsof -i :3306
# Kill the process
sudo kill -9 <PID>
```

**Windows:**

```cmd
netstat -ano | findstr :3306
taskkill /PID <PID> /F
```

---

### MySQL Won't Start (macOS)

```bash
# Check what's wrong
brew services info mysql

# Try restarting
brew services restart mysql

# Check MySQL error log
cat /opt/homebrew/var/mysql/*.err
```

---

### Lost Root Password

See the **Access Denied for root** fix above — same steps apply.

---

## Basic MySQL Commands

Once you are inside MySQL (`mysql>`), here are the most useful commands:

```sql
-- Show all databases
SHOW DATABASES;

-- Create a database
CREATE DATABASE school;

-- Select/use a database
USE school;

-- Show all tables in current database
SHOW TABLES;

-- Create a table
CREATE TABLE students (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    age INT,
    grade VARCHAR(10)
);

-- Insert data
INSERT INTO students (name, age, grade) VALUES ('Alice', 20, 'A');
INSERT INTO students (name, age, grade) VALUES ('Bob', 22, 'B');

-- View all data
SELECT * FROM students;

-- View specific columns
SELECT name, grade FROM students;

-- Filter data
SELECT * FROM students WHERE grade = 'A';

-- Update data
UPDATE students SET grade = 'A+' WHERE name = 'Alice';

-- Delete a row
DELETE FROM students WHERE name = 'Bob';

-- Delete a table
DROP TABLE students;

-- Delete a database
DROP DATABASE school;

-- Show current user
SELECT USER();

-- Show MySQL version
SELECT VERSION();

-- Exit MySQL
exit
```

---

## Quick Reference

### Commands Cheat Sheet

| Task | macOS | Windows |
|------|-------|---------|
| Login to MySQL | `mysql -u root -p` | `mysql -u root -p` |
| Start MySQL | `brew services start mysql` | `net start mysql80` |
| Stop MySQL | `brew services stop mysql` | `net stop mysql80` |
| Check status | `brew services info mysql` | `services.msc` |
| MySQL version | `mysql --version` | `mysql --version` |
| Uninstall | `brew uninstall mysql` | Control Panel → Uninstall |

---

### MySQL Login Flags Explained

| Flag | Meaning |
|------|---------|
| `-u root` | Login as user `root` |
| `-p` | Prompt for password |
| `-h 127.0.0.1` | Connect to a specific host |
| `-P 3306` | Connect on a specific port |
| `-D mydb` | Connect directly to a database |

Example with all flags:

```bash
mysql -u root -p -h 127.0.0.1 -P 3306 -D school
```

---

### Default MySQL Details

| Setting | Default Value |
|---------|--------------|
| Host | 127.0.0.1 or localhost |
| Port | 3306 |
| Root username | root |
| Data directory (macOS Homebrew) | /opt/homebrew/var/mysql |
| Data directory (Windows) | C:\ProgramData\MySQL\MySQL Server 8.0\Data |
| Config file (macOS) | /opt/homebrew/etc/my.cnf |
| Config file (Windows) | C:\ProgramData\MySQL\MySQL Server 8.0\my.ini |

---

*Guide covers MySQL 8.x — the current recommended version for all new projects.*
