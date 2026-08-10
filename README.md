# Zarao

**Zarao** est un monorepo composé d'un **backend Laravel** (API REST), d'un
**frontend Next.js** et d'une base de données **PostgreSQL**. Toute la pile
(base de données, backend, frontend) est conteneurisée avec Docker.

## Démarrage

### Tout en Docker (recommandé)

```bash
docker compose up -d --build
```

Le schéma complet (enums, tables métier, tables système Laravel) et les données
de démo sont créés automatiquement au **premier** démarrage via
`docker/init/01-schema.sql`.

| Programme            | Service `docker compose` | URL / port                          |
|----------------------|--------------------------|-------------------------------------|
| Base de données      | `db`                     | `localhost:5433` (PostgreSQL)       |
| Backend Laravel      | `backend`                | `http://localhost:8000/api`         |
| Frontend Next.js     | `frontend`               | `http://localhost:3000`             |

### Commandes de démarrage par programme

| Programme            | Démarrage Docker                    | Démarrage natif                                        |
|----------------------|-------------------------------------|--------------------------------------------------------|
| Base de données      | `docker compose up -d db`           | `docker compose up -d db`                              |
| Backend Laravel      | `docker compose up -d backend`      | `composer install && php artisan serve --port=8000`    |
| Frontend Next.js     | `docker compose up -d frontend`     | `cd frontend && npm install && npm run dev`            |

### Arrêt / réinitialisation

```bash
# Arrête tous les conteneurs (les données sont conservées dans le volume zarao_pgdata)
docker compose down

# Arrête et supprime les données du volume (réinitialisation complète)
docker compose down -v && docker compose up -d --build
```

## Captures d'écran

### Page d'accueil

![Page d'accueil](frontend/public/screenshots/accueil.png)
*La page d'accueil publique : présentation du service et recherche rapide de compétences.*

### Parcours public

| | |
|---|---|
| ![Recherche de compétences](frontend/public/screenshots/recherche.png) | ![Profil public](frontend/public/screenshots/profil-public.png) |
| *Recherche publique de compétences et d'experts.* | *Profil public d'un membre : compétences, avis et réputation.* |
| ![Connexion](frontend/public/screenshots/connexion.png) | ![Inscription](frontend/public/screenshots/inscription.png) |
| *Page de connexion (auth via Sanctum).* | *Création de compte.* |

### Espace membre (authentifié)

| | |
|---|---|
| ![Explorer](frontend/public/screenshots/explorer.png) | ![Tableau de bord](frontend/public/screenshots/tableau-de-bord.png) |
| *Explorer les experts et leurs compétences.* | *Tableau de bord personnel.* |
| ![Mes échanges](frontend/public/screenshots/echanges.png) | ![Messagerie](frontend/public/screenshots/messages.png) |
| *Suivi des échanges (en attente, planifié, terminé…).* | *Messagerie entre participants d'un échange.* |
| ![Mes compétences](frontend/public/screenshots/competences.png) | ![Mes favoris](frontend/public/screenshots/favoris.png) |
| *Compétences proposées et recherchées.* | *Experts enregistrés en favoris.* |
| ![Mes besoins](frontend/public/screenshots/besoins.png) | ![Notifications](frontend/public/screenshots/notifications.png) |
| *Besoins d'apprentissage et objectifs.* | *Centre de notifications.* |

### Administration

![Tableau de bord admin](frontend/public/screenshots/admin.png)
*Vue d'ensemble de l'activité de la plateforme (statistiques réservées aux administrateurs).*

## Base de données (Docker)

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
├── docker/
│   ├── backend/                # Dockerfile du backend Laravel (PHP 8.2 + Apache)
│   └── init/                   # 01-schema.sql (schéma + données de démo, 1er boot)
├── routes/                     # api.php, web.php, auth.php, console.php
├── frontend/                   # Frontend Next.js (App Router, Tailwind)
│   ├── app/
│   │   ├── (auth)/             # connexion, inscription, mot-de-passe-oublie
│   │   ├── (dashboard)/        # tableau-de-bord, explorer, profil, echanges,
│   │   │                       #   notifications, messages, competences, favoris,
│   │   │                       #   besoins, fil, admin (utilisateurs, echanges,
│   │   │                       #   categories, avis)
│   │   ├── recherche/          # Recherche publique d'utilisateurs
│   │   └── profil/[id]/        # Profil public d'un utilisateur
│   ├── components/
│   │   ├── layout/             # sidebar, topbar, public-header, footer
│   │   ├── ui/                 # button, card, input, badge, avatar, modal, etc.
│   │   ├── admin/              # admin-nav, admin-guard
│   │   ├── skills/             # skill-card
│   │   ├── favoris/            # favorite-button (bouton cœur ajouter/retirer)
│   │   └── home/               # ctas
│   └── lib/                    # api.ts, api-client.ts, types.ts, config.ts,
│                               #   constants.ts, icon-map.ts, utils.ts
└── docker-compose.yml          # Conteneurs db (PostgreSQL), backend et frontend
```

### API (résumé des routes)

- **Publiques** : `GET /api/users`, `GET /api/users/{id}`,
  `GET /api/categories`, `GET /api/competences`, `GET /api/competences/flux`,
  `GET /api/publications` (fil d'actualité), `GET /api/publications/{id}/commentaires`,
  `POST /api/register`, `POST /api/login`.
- **Protégées (Sanctum)** : `/me`, `/logout`, mutations users/catégories/
  compétences, `/besoins`, `/demandes`, `/echanges` (CRUD + messages +
  galerie), `/avis`, `/favoris`, `/disponibilites`, `/notifications`, et le
  fil d'actualité : `POST /api/publications`, `DELETE /api/publications/{id}`,
  `POST /api/publications/{id}/reactions`, `POST /api/publications/{id}/commentaires`,
  `DELETE /api/commentaires/{id}`.
- **Admin** : `GET /api/admin/stats`.

## Fil d'actualité

Le fil d'actualité (page `/fil`) transforme la plateforme en communauté :
les membres publient, réagissent (« Encourager » / « Adorer ») et commentent.
Il est **intégré à l'espace connecté** (sidebar) : l'utilisateur reste dans son
espace au lieu d'être renvoyé vers les pages publiques.

Les publications acceptent des **photos** (jusqu'à 6, 5 Mo chacune, formats
jpeg/png/webp/gif) : sélection dans le composant de rédaction, aperçu avant
publication, affichage en grille et plein écran au clic. Les fichiers sont
stockés dans `storage/app/public` (volume Docker `zarao_uploads` pour la
persistance) et servis via `/storage/**`.

- **Onglet Actualité** : fil des publications, triées de la plus récente à la
  plus ancienne (lecture publique, publication/réaction/commentaire réservés
  aux membres connectés).
- **Onglet Compétences** : dernières compétences ajoutées par la communauté
  (offre/demande) avec leur auteur — un bouton « Demander un échange » mène à
  la demande pré-remplie.

### Détail d'une compétence

La page `/competences/{id}` (espace connecté) présente une compétence avec sa
propre **section « À propos de l'auteur »** : avatar, bio, note moyenne et
compétences du membre, avec un bouton pour demander un échange directement. La
liste « Mes compétences » pointe vers ce détail, ainsi que les cartes du fil.

#### Compétences DEMANDE ↔ besoins d'apprentissage

Une compétence de type `DEMANDE` **est** un besoin d'apprentissage : à sa
création (`POST /api/competences`), la plateforme crée automatiquement dans la
même transaction une ligne `learning_needs` liée (statut `EN_ATTENTE`,
objectif = description fournie ou message par défaut). La suppression d'une
compétence (`DELETE /api/competences/{id}`) supprime elle aussi, en
transaction, ses besoins liés : il n'existe jamais de compétence DEMANDE ni de
besoin orphelin. Le formulaire « Nouvelle compétence » l'annonce à
l'utilisateur quand il choisit *« Je souhaite apprendre (demande) »*.

### Schéma de données (backend)

```text
publications
├── id           BIGSERIAL PK
├── user_id      BIGINT  FK → users.id (auteur)
├── contenu      TEXT
└── created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP

publication_reactions        -- une ligne par (publication, utilisateur)
├── id                 BIGSERIAL PK
├── publication_id     BIGINT  FK → publications.id
├── user_id            BIGINT  FK → users.id
├── type_reaction      VARCHAR(20)  → ENCOURAGER | ADORER
└── created_at         TIMESTAMP DEFAULT CURRENT_TIMESTAMP
       UNIQUE (publication_id, user_id)

publication_comments
├── id               BIGSERIAL PK
├── publication_id   BIGINT  FK → publications.id
├── user_id          BIGINT  FK → users.id
├── contenu          TEXT
└── created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP
```

- Modèles `Publication`, `PublicationReaction`, `PublicationComment` :
  `$timestamps = false` (horodatage posé par `CURRENT_TIMESTAMP`) et
  `$dates = ['created_at']` (dates exposées en ISO 8601).
- **Réaction : une seule par utilisateur et par publication** (contrainte
  `UNIQUE`). Le basculement `POST /publications/{id}/reactions` crée, change
  ou supprime la réaction selon le type envoyé.
- **Compteurs anti N+1** : le fil charge en une requête le nombre
  d'« encourager », d'« adorer » et de commentaires (avecCount), puis les
  réactions de l'utilisateur connecté (une seule requête `pluck`).
- **Suppression cascade** : détruire une publication supprime ses réactions
  et commentaires (FK `ON DELETE CASCADE`).

## Favoris

Chaque membre (espace connecté) peut enregistrer des experts pour les retrouver
facilement. L'ajout/le retrait se font directement depuis le **profil public**
d'un expert (bouton cœur). Si un visiteur non connecté clique sur le cœur, il
est redirigé vers la page de connexion.

### Schéma de données (backend)

Table `favoris` : une ligne par paire (membre, expert).

```text
favoris
├── id          BIGSERIAL PK
├── user_id     BIGINT  FK → users.id     (membre qui enregistre)
├── expert_id   BIGINT  FK → users.id     (expert enregistré)
└── created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
       UNIQUE (user_id, expert_id)          -- pas de doublon
```

- Modèle `App\Models\Favori` ; contrainte `UNIQUE (user_id, expert_id)` garantie
  par la base : `store` utilise `firstOrCreate` (ajouter un favori déjà présent
  est sans effet).
- `FavoriResource` **embarque l'expert complet** (relation `expert`) : note
  moyenne, nombre d'avis et d'échanges sont fournis via le `UserResource`
  embarqué. Le frontend n'a donc plus à joindre `/users` pour afficher la carte.
- **Pré-charge en masse** (`User::prechargeAgregats`) des agrégats des experts
  dans `FavoriController@index` : même technique anti N+1 que `GET /users`
  (3 requêtes au lieu de 1 par expert).

### Routes API

```
GET    /api/favoris          → favoris de l'utilisateur connecté
POST   /api/favoris          → ajouter un favori (body : { expertId })
DELETE /api/favoris/{id}     → retirer un favori (propriétaire uniquement)
```

### Côté frontend

- `frontend/components/favoris/favorite-button.tsx` : bouton cœur réutilisable
  (`FavoriteButton`), état courant (favori ou non) chargé depuis `/favoris`,
  bascule add/remove, redirection `/connexion?next=/profil/{id}` si non connecté.
- `frontend/app/(dashboard)/favoris/page.tsx` : « Mes favoris » — cartes des
  experts (avatar, bio, note, nombre d'avis) avec les boutons « Voir le profil »,
  « Demander un échange » et un bouton de retrait direct (suppression optimiste
  locale).

## Messagerie

La messagerie permet aux participants d'un échange de discuter entre eux.

### Schéma de données (backend)

Table `messages` (aucun lien direct avec `exchanges` dans la base) :

```text
messages
├── id           BIGSERIAL PK
├── sender_id    BIGINT  FK → users.id
├── receiver_id  BIGINT  FK → users.id
├── contenu      TEXT    (non null)
├── lu           BOOLEAN DEFAULT FALSE
└── created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
```

- Modèle `App\Models\Message` : `$timestamps = false` (le timestamp est posé par
  le défaut SQL `CURRENT_TIMESTAMP`, pas par Eloquent) et `$dates = ['created_at']`
  pour que la date soit exposée en ISO 8601.
- L'association à un échange est **implicite** : la table n'a pas de colonne
  `exchange_id`. Elle est déduite de la paire `(requester_id, expert_id)` de
  l'échange. La ressource renvoie néanmoins un champ `echangeId` (attribut
  non persistant posé côté contrôleur).

### Routes API

```
GET  /api/echanges/{id}/messages   → MessageController@byExchange
POST /api/echanges/{id}/messages   → MessageController@store
```

Les deux routes sont protégées par `auth:sanctum`.

### MessageController (logique métier)

- **`byExchange($exchangeId)`** — renvoie les messages d'un échange :
  1. Charge l'échange (`findOrFail`).
  2. Récupère les messages dont l'expéditeur/destinataire correspondent à la
     paire `requester_id` ↔ `expert_id` de l'échange (dans les deux sens).
  3. Pose `echange_id` sur chaque message (attribut non persistant).
  4. Retourne la collection `MessageResource`.
- **`store(Request, $exchangeId)`** — envoie un message :
  1. Valide `contenu` (requis, string).
  2. Charge l'échange ; le destinataire est déduit : si l'utilisateur connecté
     est le demandeur (`requester_id`), il écrit à l'expert (`expert_id`),
     sinon l'inverse.
  3. Crée le message (`sender_id`, `receiver_id`, `contenu`, `lu = false`).
  4. `refresh()` pour recharger `created_at` (défaut SQL) puis `echange_id`
     posé pour la ressource.
  5. Retourne la ressource directement (statut 201) — et non une enveloppe
     `{message, message_data}`.

### MessageResource

```php
return [
    'id'           => $this->id,
    'echangeId'    => $this->echange_id,     // attribut non persistant
    'expediteurId' => $this->sender_id,
    'contenu'      => $this->contenu,
    'lu'           => (bool) $this->lu,
    'creeLe'       => $this->created_at,     // ISO 8601
];
```

### Premier message d'un échange

À la **création d'un échange** (`ExchangeController@store`), si un champ
`message` est fourni dans la requête, un premier message est inséré :
expéditeur = demandeur (`requester_id`), destinataire = expert (`expert_id`).
Ainsi la demande initiale du formulaire *« Demander un échange »* devient la
première ligne de la conversation.

### Côté frontend

- `frontend/lib/api.ts` : `getMessages(echangeId)` (GET) et
  `envoyerMessage(echangeId, contenu)` (POST) ; `apiRequest` dé-enveloppe la
  ressource `{"data": {...}}` pour renvoyer l'objet `Message` brut.
- `frontend/app/(dashboard)/messages/page.tsx` : liste des conversations
  (échanges de l'utilisateur), fenêtre de discussion, envoi optimiste
  (le message renvoyé par le POST est ajouté à la liste locale).

## Licence

Zarao est un logiciel open source distribué sous la licence [MIT](https://opensource.org/licenses/MIT).
