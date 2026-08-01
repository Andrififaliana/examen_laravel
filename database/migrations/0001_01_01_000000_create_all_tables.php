<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // =====================
        // ENUMS (PostgreSQL)
        // =====================
        DB::statement("CREATE TYPE role_user AS ENUM ('MEMBRE', 'ADMIN')");
        DB::statement("CREATE TYPE niveau_competence AS ENUM ('DEBUTANT', 'INTERMEDIAIRE', 'EXPERT')");
        DB::statement("CREATE TYPE type_competence AS ENUM ('OFFRE', 'DEMANDE')");
        DB::statement("CREATE TYPE statut_besoin AS ENUM ('EN_ATTENTE', 'SATISFAIT', 'ANNULE')");
        DB::statement("CREATE TYPE statut_echange AS ENUM ('EN_ATTENTE', 'ACCEPTE', 'PLANIFIE', 'EN_COURS', 'TERMINE', 'REFUSE', 'ANNULE')");

        // =====================
        // USERS
        // =====================
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('nom', 100);
            $table->string('prenom', 100);
            $table->string('email', 150)->unique();
            $table->string('password', 255);
            $table->text('photo_url')->nullable();
            $table->text('biographie')->nullable();
            $table->enum('role', ['MEMBRE', 'ADMIN'])->default('MEMBRE');
            $table->timestamp('email_verified_at')->nullable();
            $table->timestamps();
        });

        // =====================
        // RESET DE MOT DE PASSE
        // =====================
        Schema::create('password_reset_tokens', function (Blueprint $table) {
            $table->string('email', 150)->primary();
            $table->string('token');
            $table->timestamp('created_at')->nullable();
        });

        // =====================
        // TOKENS SANCTUM (auth API)
        // =====================
        Schema::create('personal_access_tokens', function (Blueprint $table) {
            $table->id();
            $table->morphs('tokenable');
            $table->text('name');
            $table->string('token', 64)->unique();
            $table->text('abilities')->nullable();
            $table->timestamp('last_used_at')->nullable();
            $table->timestamp('expires_at')->nullable()->index();
            $table->timestamps();
        });

        // =====================
        // CATEGORIES
        // =====================
        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->string('nom', 100);
            $table->text('description')->nullable();
            $table->timestamp('created_at')->useCurrent();
        });

        // =====================
        // SKILLS
        // =====================
        Schema::create('skills', function (Blueprint $table) {
            $table->id();
            $table->string('nom', 100);
            $table->enum('niveau', ['DEBUTANT', 'INTERMEDIAIRE', 'EXPERT']);
            $table->enum('type', ['OFFRE', 'DEMANDE']);
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('category_id')->constrained('categories');
            $table->timestamp('created_at')->useCurrent();

            $table->index('nom');
            $table->index('category_id');
        });

        // =====================
        // LEARNING_NEEDS
        // =====================
        Schema::create('learning_needs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('skill_id')->constrained('skills');
            $table->text('objectif')->nullable();
            $table->enum('statut', ['EN_ATTENTE', 'SATISFAIT', 'ANNULE'])->default('EN_ATTENTE');
            $table->timestamp('created_at')->useCurrent();
        });

        // =====================
        // EXCHANGES
        // =====================
        Schema::create('exchanges', function (Blueprint $table) {
            $table->id();
            $table->foreignId('requester_id')->constrained('users');
            $table->foreignId('expert_id')->constrained('users');
            $table->foreignId('skill_id')->constrained('skills');
            $table->date('date_echange')->nullable();
            $table->enum('statut', ['EN_ATTENTE', 'ACCEPTE', 'TERMINE', 'REFUSE'])->default('EN_ATTENTE');
            $table->timestamp('created_at')->useCurrent();

            $table->index('statut');
        });

        // =====================
        // EXCHANGE_IMAGES
        // =====================
        Schema::create('exchange_images', function (Blueprint $table) {
            $table->id();
            $table->foreignId('exchange_id')->constrained('exchanges')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained('users');
            $table->text('image_url');
            $table->text('description')->nullable();
            $table->timestamp('created_at')->useCurrent();
        });

        // =====================
        // MESSAGES
        // =====================
        Schema::create('messages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sender_id')->constrained('users');
            $table->foreignId('receiver_id')->constrained('users');
            $table->text('contenu');
            $table->boolean('lu')->default(false);
            $table->timestamp('created_at')->useCurrent();

            $table->index('receiver_id');
        });

        // =====================
        // REVIEWS
        // =====================
        Schema::create('reviews', function (Blueprint $table) {
            $table->id();
            $table->foreignId('exchange_id')->constrained('exchanges')->cascadeOnDelete();
            $table->foreignId('auteur_id')->constrained('users');
            $table->integer('note')->checkBetween(1, 5);
            $table->text('commentaire')->nullable();
            $table->timestamp('created_at')->useCurrent();
        });

        // =====================
        // NOTIFICATIONS
        // =====================
        Schema::create('notifications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->text('message');
            $table->boolean('lu')->default(false);
            $table->timestamp('created_at')->useCurrent();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notifications');
        Schema::dropIfExists('reviews');
        Schema::dropIfExists('messages');
        Schema::dropIfExists('exchange_images');
        Schema::dropIfExists('exchanges');
        Schema::dropIfExists('learning_needs');
        Schema::dropIfExists('skills');
        Schema::dropIfExists('categories');
        Schema::dropIfExists('personal_access_tokens');
        Schema::dropIfExists('password_reset_tokens');
        Schema::dropIfExists('users');

        DB::statement("DROP TYPE IF EXISTS statut_echange");
        DB::statement("DROP TYPE IF EXISTS statut_besoin");
        DB::statement("DROP TYPE IF EXISTS type_competence");
        DB::statement("DROP TYPE IF EXISTS niveau_competence");
        DB::statement("DROP TYPE IF EXISTS role_user");
    }
};
