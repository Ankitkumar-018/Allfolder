#!/bin/bash
# Usage: ./run_split.sh "Set 3PDF"
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
"$DIR/.venv/bin/python3" "$DIR/split_certificates.py" "$1"
