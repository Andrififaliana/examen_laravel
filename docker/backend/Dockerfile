# Image de base : PHP 8.2 + Apache (compatible Laravel 12, PHP ^8.2)
FROM php:8.2-apache

# --- Extensions requises ---
# pdo_pgsql : pilote PostgreSQL utilisé par Eloquent
# zip + unzip : nécessaires à Composer pour décompresser les archives dist
RUN apt-get update \
    && apt-get install -y --no-install-recommends libpq-dev libzip-dev unzip \
    && docker-php-ext-install pdo_pgsql zip \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

# --- Apache : réécriture + DocumentRoot vers public/ + AllowOverride ---
ENV APACHE_DOCUMENT_ROOT=/var/www/html/public
RUN a2enmod rewrite \
    && sed -ri -e 's!/var/www/html!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/sites-available/000-default.conf \
    && sed -ri -e 's!/var/www/!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/apache2.conf \
    && sed -ri -e 's/AllowOverride None/AllowOverride All/g' /etc/apache2/apache2.conf

# --- Composer ---
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

# Installation des dépendances (cache couche : composer.json / composer.lock d'abord)
COPY composer.json composer.lock ./
RUN composer install --no-interaction --prefer-dist --no-scripts --no-autoloader

# Copie de l'application (le .dockerignore exclut vendor, node_modules, .env…)
COPY . .

# Génération de l'autoloader optimisé (sans scripts pour ne pas lancer artisan)
RUN composer dump-autoload --optimize --no-scripts

# Droits d'écriture pour les caches et logs Laravel
RUN chown -R www-data:www-data storage bootstrap/cache

EXPOSE 80

CMD ["apache2-foreground"]
