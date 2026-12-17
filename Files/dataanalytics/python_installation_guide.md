# Python Installation Guide

A complete guide to installing Python on macOS, Windows, and Linux.

---

## Table of Contents

1. [macOS Installation](#macos-installation)
2. [Windows Installation](#windows-installation)
3. [Linux Installation](#linux-installation)
4. [Verify Installation](#verify-installation)
5. [Install pip](#install-pip)
6. [Virtual Environments](#virtual-environments)
7. [Managing Multiple Python Versions](#managing-multiple-python-versions)
8. [Uninstall Python](#uninstall-python)
9. [Common Issues & Fixes](#common-issues--fixes)

---

## macOS Installation

### Option 1: Using Homebrew (Recommended)

Homebrew is the easiest and most flexible way to manage Python on macOS.

**Step 1 — Install Homebrew** (skip if already installed)

```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

**Step 2 — Install Python**

```bash
brew install python3
```

**Step 3 — Verify**

```bash
python3 --version
pip3 --version
```

**Useful Homebrew commands:**

```bash
brew upgrade python3       # Upgrade to latest version
brew uninstall python3     # Uninstall
brew reinstall python3     # Reinstall
```

---

### Option 2: Official Installer (python.org)

1. Go to [https://www.python.org/downloads/](https://www.python.org/downloads/)
2. Click **Download Python 3.x.x** (latest stable version)
3. Open the downloaded `.pkg` file
4. Follow the installer steps
5. Open Terminal and verify:

```bash
python3 --version
```

---

### Option 3: Using pyenv (for managing multiple versions)

```bash
# Install pyenv
brew install pyenv

# Add to shell config (~/.zshrc or ~/.bash_profile)
echo 'export PYENV_ROOT="$HOME/.pyenv"' >> ~/.zshrc
echo 'export PATH="$PYENV_ROOT/bin:$PATH"' >> ~/.zshrc
echo 'eval "$(pyenv init -)"' >> ~/.zshrc

# Reload shell
source ~/.zshrc

# Install a Python version
pyenv install 3.12.0

# Set as global default
pyenv global 3.12.0
```

---

## Windows Installation

### Option 1: Official Installer (Recommended)

1. Go to [https://www.python.org/downloads/windows/](https://www.python.org/downloads/windows/)
2. Click **Download Python 3.x.x**
3. Run the `.exe` installer
4. **Important:** Check the box that says **"Add Python to PATH"** before clicking Install
5. Click **Install Now**
6. Open Command Prompt and verify:

```cmd
python --version
pip --version
```

---

### Option 2: Microsoft Store

1. Open the **Microsoft Store**
2. Search for **Python**
3. Select the latest version (e.g., Python 3.12)
4. Click **Get / Install**
5. Verify in Command Prompt:

```cmd
python --version
```

---

### Option 3: Using winget (Windows Package Manager)

```cmd
winget install Python.Python.3.12
```

---

### Option 4: Using Chocolatey

```cmd
choco install python
```

---

### Add Python to PATH (Windows — Manual Fix)

If `python` is not recognized after install:

1. Search for **"Environment Variables"** in Start Menu
2. Click **Edit the system environment variables**
3. Click **Environment Variables**
4. Under **System Variables**, find and select **Path** → click **Edit**
5. Click **New** and add:
   ```
   C:\Users\YourName\AppData\Local\Programs\Python\Python312\
   C:\Users\YourName\AppData\Local\Programs\Python\Python312\Scripts\
   ```
6. Click OK and restart Command Prompt

---

## Linux Installation

### Ubuntu / Debian

```bash
# Update package list
sudo apt update

# Install Python 3
sudo apt install python3 python3-pip -y

# Verify
python3 --version
pip3 --version
```

**Install a specific version:**

```bash
sudo apt install python3.12 -y
```

---

### Fedora / RHEL / CentOS

```bash
sudo dnf install python3 python3-pip -y
```

---

### Arch Linux

```bash
sudo pacman -S python python-pip
```

---

### Build from Source (Any Linux)

```bash
# Install dependencies
sudo apt install build-essential zlib1g-dev libncurses5-dev \
  libgdbm-dev libnss3-dev libssl-dev libreadline-dev libffi-dev wget -y

# Download Python source
wget https://www.python.org/ftp/python/3.12.0/Python-3.12.0.tgz

# Extract
tar -xf Python-3.12.0.tgz
cd Python-3.12.0

# Configure and build
./configure --enable-optimizations
make -j$(nproc)
sudo make altinstall

# Verify
python3.12 --version
```

---

## Verify Installation

Run these commands in your terminal / command prompt to confirm Python is working:

```bash
# Check Python version
python3 --version

# Check pip version
pip3 --version

# Run a quick test
python3 -c "print('Hello, Python!')"
```

Expected output:
```
Python 3.12.x
pip 24.x.x from ...
Hello, Python!
```

---

## Install pip

pip is Python's package manager. It usually comes with Python, but if it's missing:

**macOS / Linux:**

```bash
python3 -m ensurepip --upgrade
# or
curl https://bootstrap.pypa.io/get-pip.py | python3
```

**Windows:**

```cmd
python -m ensurepip --upgrade
```

**Upgrade pip:**

```bash
pip3 install --upgrade pip
```

---

## Virtual Environments

Always use a virtual environment to isolate project dependencies.

### Create and activate a virtual environment

**macOS / Linux:**

```bash
# Create
python3 -m venv venv

# Activate
source venv/bin/activate

# Deactivate
deactivate
```

**Windows:**

```cmd
# Create
python -m venv venv

# Activate
venv\Scripts\activate

# Deactivate
deactivate
```

### Install packages inside the virtual environment

```bash
pip install requests numpy pandas
pip install -r requirements.txt
```

### Save and restore dependencies

```bash
# Save
pip freeze > requirements.txt

# Restore
pip install -r requirements.txt
```

---

## Managing Multiple Python Versions

### Using pyenv (macOS / Linux)

```bash
# List available versions
pyenv install --list

# Install a specific version
pyenv install 3.11.0
pyenv install 3.12.0

# Set global default
pyenv global 3.12.0

# Set local version for a project (creates .python-version file)
pyenv local 3.11.0

# Check current version
pyenv version

# List installed versions
pyenv versions
```

### Using py launcher (Windows)

After installing multiple versions on Windows:

```cmd
# Run with specific version
py -3.11 script.py
py -3.12 script.py

# Check available versions
py --list
```

---

## Uninstall Python

### macOS — Homebrew

```bash
brew uninstall python3
```

### macOS — Official Installer

```bash
sudo rm -rf /Library/Frameworks/Python.framework
sudo rm -rf /Applications/Python\ 3.*
```

> **Note:** Never remove `/usr/bin/python3` — that is macOS's system Python and is required by the OS.

### Windows

1. Open **Settings** → **Apps**
2. Search for **Python**
3. Click **Uninstall**

Or via Command Prompt:

```cmd
winget uninstall Python.Python.3.12
```

### Linux (Ubuntu / Debian)

```bash
sudo apt remove python3 python3-pip -y
sudo apt autoremove -y
```

---

## Common Issues & Fixes

### `python3: command not found`

- **macOS:** Install via Homebrew: `brew install python3`
- **Linux:** Install via apt: `sudo apt install python3`
- **Windows:** Reinstall and check "Add Python to PATH"

---

### `pip: command not found`

```bash
python3 -m pip install --upgrade pip
```

---

### `Permission denied` errors

Never use `sudo pip install`. Use a virtual environment instead:

```bash
python3 -m venv venv
source venv/bin/activate
pip install <package>
```

---

### Multiple Python versions conflicting

Use `pyenv` to manage versions cleanly and avoid conflicts.

---

### SSL Certificate errors (macOS)

```bash
/Applications/Python\ 3.x/Install\ Certificates.command
```

---

### `python` vs `python3`

On macOS and Linux, always use `python3` and `pip3`. On Windows with a single install, `python` and `pip` work directly.

To alias `python` to `python3` on macOS/Linux, add to `~/.zshrc` or `~/.bashrc`:

```bash
alias python=python3
alias pip=pip3
```

Then reload:

```bash
source ~/.zshrc
```

---

## Quick Reference

| Task | macOS/Linux | Windows |
|---|---|---|
| Check version | `python3 --version` | `python --version` |
| Run script | `python3 script.py` | `python script.py` |
| Install package | `pip3 install pkg` | `pip install pkg` |
| Create venv | `python3 -m venv venv` | `python -m venv venv` |
| Activate venv | `source venv/bin/activate` | `venv\Scripts\activate` |
| Deactivate venv | `deactivate` | `deactivate` |
| Upgrade pip | `pip3 install --upgrade pip` | `pip install --upgrade pip` |

---

*Guide covers Python 3.x — Python 2 is end-of-life and should not be used.*
