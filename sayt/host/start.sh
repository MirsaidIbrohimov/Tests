#!/bin/sh
set -e
mkdir -p "$DATA_DIR"
chown -R nobody:nobody "$DATA_DIR"
php-fpm83 -F -O &
exec caddy run --config /etc/caddy/Caddyfile --adapter caddyfile
