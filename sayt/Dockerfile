# PyMaster LMS: PHP 8.3 + Apache. Baza DATA_DIR papkasida, hostda shu yo'lga disk (volume) ulanadi.
FROM php:8.3-apache
ENV PORT=8000 DATA_DIR=/data
RUN a2enmod headers expires deflate \
 && sed -i 's/^Listen 80$/Listen ${PORT}/' /etc/apache2/ports.conf \
 && sed -i 's/<VirtualHost \*:80>/<VirtualHost *:${PORT}>/' /etc/apache2/sites-available/000-default.conf \
 && printf '%s\n' \
    'ServerName localhost' 'ServerTokens Prod' 'ServerSignature Off' \
    '<Directory /var/www/html>' '  Options -Indexes' '</Directory>' \
    'Header always set X-Content-Type-Options nosniff' \
    'Header always set X-Frame-Options SAMEORIGIN' \
    'Header always set Referrer-Policy same-origin' \
    '<FilesMatch "\.(html|js|css|py)$">' '  Header set Cache-Control "no-cache"' '</FilesMatch>' \
    > /etc/apache2/conf-available/lms.conf \
 && a2enconf lms \
 && printf '%s\n' '#!/bin/sh' 'set -e' 'mkdir -p "$DATA_DIR"' 'chown -R www-data:www-data "$DATA_DIR"' 'exec apache2-foreground' > /usr/local/bin/lms-start \
 && chmod +x /usr/local/bin/lms-start
COPY . /var/www/html/
EXPOSE 8000
CMD ["lms-start"]
