FROM php:8.2-fpm-alpine

RUN apk add --no-cache \
    bash icu-dev libzip-dev oniguruma-dev postgresql-dev \
    zlib-dev libpng-dev libjpeg-turbo-dev freetype-dev \
    git curl

RUN docker-php-ext-configure gd --with-freetype --with-jpeg \
 && docker-php-ext-install pdo_pgsql intl zip bcmath gd opcache

RUN apk add --no-cache --virtual .build-deps $PHPIZE_DEPS \
 && pecl install redis \
 && docker-php-ext-enable redis \
 && apk del .build-deps

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

COPY docker/php/php.ini /usr/local/etc/php/conf.d/php.ini
COPY docker/php/zz-www.conf /usr/local/etc/php-fpm.d/zz-www.conf
