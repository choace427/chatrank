#!/bin/zsh

set -euo pipefail

# Build secrets
isProd=false
if [ "$#" -gt 0 ]; then
  if [ "$1" = "--prod" ]; then
    isProd=true
  fi
fi

echo "Building secrets for $(if $isProd; then echo "prod"; else echo "dev"; fi)"

# cd to the root of the repo
goToTopLevel () {
  cd "$(git rev-parse --show-toplevel)"
}

goToConfig () {
  goToTopLevel
  cd lib/config
}

goToConfig
DEV_VARIABLES=$(cat ./.dev.vars)
PROD_VARIABLES=$(cat ./.prod.vars)

# Write dev vars to each exec directory

# iterate through directories in exec
goToTopLevel
cd exec
for dir in */; do
  if [ "$dir" = "scripts/" ]; then
    continue
  fi

  cd $dir
  echo "Writing secrets to $dir"
  echo "$DEV_VARIABLES" > ./.dev.vars
  echo "$PROD_VARIABLES" > ./.prod.vars

  # create json file
  # echo "{}" > ./secrets.json

  cd ..
done

goToTopLevel
cd lib
for dir in */; do
  if [ "$dir" = "scripts/" ]; then
    continue
  fi

  cd $dir
  echo "Writing secrets to $dir"
  echo "$DEV_VARIABLES" > ./.dev.vars
  echo "$PROD_VARIABLES" > ./.prod.vars

  # create json file
  # echo "{}" > ./secrets.json

  cd ..
done