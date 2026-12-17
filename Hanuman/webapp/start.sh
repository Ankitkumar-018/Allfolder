#!/bin/bash
cd "$(dirname "$0")"
open http://127.0.0.1:5055 &
./venv/bin/python app.py
