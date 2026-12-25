# PyMaster LMS: Caddy + PHP-FPM.
# caddy obrazi hosting serverida doim bor (statik saytlar shunda ishlaydi), PHP esa bir necha MB paket:
# rasmiy php:apache obrazi (~150 MB) serverga juda sekin yuklanib, build 30 daqiqalik chegaraga urilardi.
FROM caddy:2.10.2-alpine
RUN apk add --no-cache php83 php83-fpm php83-mbstring
ENV PORT=8000 DATA_DIR=/data XDG_DATA_HOME=/tmp/caddy XDG_CONFIG_HOME=/tmp/caddy
COPY host/Caddyfile /etc/caddy/Caddyfile
COPY host/fpm.conf /etc/php83/php-fpm.d/www.conf
COPY host/start.sh /usr/local/bin/lms-start
RUN sed -i 's/\r$//' /usr/local/bin/lms-start /etc/caddy/Caddyfile /etc/php83/php-fpm.d/www.conf \
 && chmod +x /usr/local/bin/lms-start \
 && php-fpm83 -t \
 && caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile
COPY . /srv
RUN rm -rf /srv/host
EXPOSE 8000
CMD ["lms-start"]
