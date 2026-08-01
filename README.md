<p align="center"><a href="https://laravel.com" target="_blank"><img src="https://raw.githubusercontent.com/laravel/art/master/logo-lockup/5%20SVG/2%20CMYK/1%20Full%20Color/laravel-logolockup-cmyk-red.svg" width="400" alt="Laravel Logo"></a></p>

<p align="center">
<a href="https://github.com/laravel/framework/actions"><img src="https://github.com/laravel/framework/workflows/tests/badge.svg" alt="Build Status"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/dt/laravel/framework" alt="Total Downloads"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/v/laravel/framework" alt="Latest Stable Version"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/l/laravel/framework" alt="License"></a>
</p>

## About Laravel

Laravel is a web application framework with expressive, elegant syntax. We believe development must be an enjoyable and creative experience to be truly fulfilling. Laravel takes the pain out of development by easing common tasks used in many web projects, such as:

- [Simple, fast routing engine](https://laravel.com/docs/routing).
- [Powerful dependency injection container](https://laravel.com/docs/container).
- Multiple back-ends for [session](https://laravel.com/docs/session) and [cache](https://laravel.com/docs/cache) storage.
- Expressive, intuitive [database ORM](https://laravel.com/docs/eloquent).
- Database agnostic [schema migrations](https://laravel.com/docs/migrations).
- [Robust background job processing](https://laravel.com/docs/queues).
- [Real-time event broadcasting](https://laravel.com/docs/broadcasting).

Laravel is accessible, powerful, and provides tools required for large, robust applications.

## Learning Laravel

Laravel has the most extensive and thorough [documentation](https://laravel.com/docs) and video tutorial library of all modern web application frameworks, making it a breeze to get started with the framework. You can also check out [Laravel Learn](https://laravel.com/learn), where you will be guided through building a modern Laravel application.

If you don't feel like reading, [Laracasts](https://laracasts.com) can help. Laracasts contains thousands of video tutorials on a range of topics including Laravel, modern PHP, unit testing, and JavaScript. Boost your skills by digging into our comprehensive video library.

## Laravel Sponsors

We would like to extend our thanks to the following sponsors for funding Laravel development. If you are interested in becoming a sponsor, please visit the [Laravel Partners program](https://partners.laravel.com).

### Premium Partners

- **[Vehikl](https://vehikl.com)**
- **[Tighten Co.](https://tighten.co)**
- **[Kirschbaum Development Group](https://kirschbaumdevelopment.com)**
- **[64 Robots](https://64robots.com)**
- **[Curotec](https://www.curotec.com/services/technologies/laravel)**
- **[DevSquad](https://devsquad.com/hire-laravel-developers)**
- **[Redberry](https://redberry.international/laravel-development)**
- **[Active Logic](https://activelogic.com)**

## Contributing

Thank you for considering contributing to the Laravel framework! The contribution guide can be found in the [Laravel documentation](https://laravel.com/docs/contributions).

## Code of Conduct

In order to ensure that the Laravel community is welcoming to all, please review and abide by the [Code of Conduct](https://laravel.com/docs/contributions#code-of-conduct).

## Security Vulnerabilities

If you discover a security vulnerability within Laravel, please send an e-mail to Taylor Otwell via [taylor@laravel.com](mailto:taylor@laravel.com). All security vulnerabilities will be promptly addressed.

## Base de données (Docker)

La base PostgreSQL est containerisée dans Docker :

```bash
# Démarre le conteneur PostgreSQL (port hôte 5433 → 5432 interne)
docker compose up -d

# Arrête le conteneur (les données sont conservées dans le volume zarao_pgdata)
docker compose down

# Arrête et supprime les données du volume (réinitialisation complète)
docker compose down -v && docker compose up -d
```

- Le schéma complet (enums, tables métier, tables système Laravel) et les données de démo
  sont créés automatiquement au **premier** démarrage via `docker/init/01-schema.sql`.
- Configuration : voir les variables `DB_*` dans `.env` (port 5433, base `zarao`,
  utilisateur `postgres`, mot de passe `zarao`). Le conteneur relit ces valeurs
  depuis `.env` au premier démarrage.
- ⚠️ Le mot de passe `POSTGRES_PASSWORD` n'est appliqué qu'à la **création** du
  volume. Si vous changez `DB_PASSWORD` dans `.env`, pensez à recréer le volume
  (`docker compose down -v && docker compose up -d`), sinon la base conservera
  l'ancien mot de passe.
- ⚠️ Après toute modification du `.env`, relancez `php artisan config:clear`
  (les valeurs en cache ne sont pas relues automatiquement).
- Comptes de démo (mot de passe : `password`) :
  - `admin@zarao.fr` (administrateur)
  - `mialy@zarao.fr` / `hery@zarao.fr` (membres)

## Utilisateur seedé

Le seeder Laravel (`database/seeders/DatabaseSeeder.php`) crée un utilisateur de
test :

```php
User::factory()->create([
    'name' => 'Test User',
    'email' => 'test@example.com',
]);
```

| Champ    | Valeur                 |
|----------|------------------------|
| nom      | `Test User`            |
| email    | `test@example.com`     |
| password | `password`             |

Pour l'exécuter :

```bash
php artisan db:seed
```

> ⚠️ Le seeder utilise les champs par défaut de `UserFactory` (`name`,
> `password`). Note : le modèle `User` utilise des colonnes `nom` / `prenom`,
> le champ `name` du seeder ne correspond donc à aucune colonne `fillable`.

## Structure de l'application

Le projet est un monorepo composé d'un **backend Laravel** (API REST) et d'un
**frontend Next.js**.

```text
examen_laravel/
├── app/                        # Backend Laravel (API)
│   ├── Http/
│   │   ├── Controllers/
│   │   │   ├── Api/            # API REST (Auth, User, Category, Skill,
│   │   │   │                   #   LearningNeed, Exchange, ExchangeImage,
│   │   │   │                   #   Message, Review, Notification, Demande,
│   │   │   │                   #   Favori, Disponibilite, Stats)
│   │   │   └── Auth/           # Contrôleurs d'authentification web (Laravel Breeze)
│   │   ├── Middleware/         # AdminMiddleware (garde des routes admin)
│   │   ├── Requests/           # Validation (LoginRequest, ProfileUpdateRequest)
│   │   └── Resources/          # API Resources (transformation JSON)
│   ├── Models/                 # Eloquent : User, Skill, Review, Notification,
│   │                           #   Message, LearningNeed, Favori, ExchangeImage,
│   │                           #   Exchange, Disponibilite, DemandeEchange, Category
│   ├── Providers/              # AppServiceProvider
│   └── View/Components/        # Layouts Blade (AppLayout, GuestLayout)
├── database/
│   ├── factories/              # UserFactory
│   ├── migrations/             # Schéma : users, categories, skills, learning_needs,
│   │                           #   exchanges, exchange_images, messages, reviews,
│   │                           #   notifications + tables système (Sanctum, etc.)
│   └── seeders/                # DatabaseSeeder (utilisateur de test)
├── docker/init/                # 01-schema.sql (schéma + données de démo, 1er boot)
├── routes/                     # api.php, web.php, auth.php, console.php
├── frontend/                   # Frontend Next.js (App Router, Tailwind)
│   ├── app/
│   │   ├── (auth)/             # connexion, inscription, mot-de-passe-oublie
│   │   ├── (dashboard)/        # tableau-de-bord, explorer, profil, echanges,
│   │   │                       #   notifications, messages, competences, favoris,
│   │   │                       #   besoins, admin (utilisateurs, echanges,
│   │   │                       #   categories, avis)
│   │   ├── recherche/          # Recherche publique d'utilisateurs
│   │   └── profil/[id]/        # Profil public d'un utilisateur
│   ├── components/
│   │   ├── layout/             # sidebar, topbar, public-header, footer
│   │   ├── ui/                 # button, card, input, badge, avatar, modal, etc.
│   │   ├── admin/              # admin-nav, admin-guard
│   │   ├── skills/             # skill-card
│   │   └── home/               # ctas
│   └── lib/                    # api.ts, api-client.ts, types.ts, config.ts,
│                               #   constants.ts, icon-map.ts, utils.ts
└── docker-compose.yml          # Conteneur PostgreSQL (port hôte 5433)
```

### API (résumé des routes)

- **Publiques** : `GET /api/users`, `GET /api/users/{id}`,
  `GET /api/categories`, `GET /api/competences`, `POST /api/register`,
  `POST /api/login`.
- **Protégées (Sanctum)** : `/me`, `/logout`, mutations users/catégories/
  compétences, `/besoins`, `/demandes`, `/echanges` (CRUD + messages +
  galerie), `/avis`, `/favoris`, `/disponibilites`, `/notifications`.
- **Admin** : `GET /api/admin/stats`.

## License

The Laravel framework is open-sourced software licensed under the [MIT license](https://opensource.org/licenses/MIT).
