#!/bin/sh
set -eu
export HOSTNAME=0.0.0.0 PORT=8080
mkdir -p /tmp/site
ln -sfn "$LAMBDA_TASK_ROOT/node_modules" /tmp/site/node_modules
ln -sfn "$LAMBDA_TASK_ROOT/public" /tmp/site/public
cp -R .next server.js package.json /tmp/site/
cd /tmp/site
exec node server.js
