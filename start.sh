#!/bin/bash

echo "Starting Volitov D website..."

echo "Config ready - using js/config.js"

python3 -m http.server 5000 --bind 0.0.0.0
