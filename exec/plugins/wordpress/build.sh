#!/bin/bash

# cd to the directory of the script
cd $(dirname "$0")
pwd

# zip the src directory into a file called chatrank.zip
zip -r chatrank.zip src
echo "Built chatrank.zip"

# Copy it into www/public/downloads/plugins/wordpress, make sure to create the directory if it doesn't exist
mkdir -p ../../www/public/downloads/plugins/wordpress
cp chatrank.zip ../../www/public/downloads/plugins/wordpress/
echo "Copied chatrank.zip to ../../www/public/downloads/plugins/wordpress"

