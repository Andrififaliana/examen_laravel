<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Publications du fil d'actualité (publiposts).
        Schema::create('publications', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id');
            $table->text('contenu');
            $table->timestamp('created_at')->useCurrent();
            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
        });

        // Réactions « encourager » / « adoré » : une réaction par utilisateur et par
        // publication (le type peut changer, jamais deux en même temps).
        Schema::create('publication_reactions', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('publication_id');
            $table->unsignedBigInteger('user_id');
            // Valeurs : ENCOURAGER / ADORE (validées côté contrôleur).
            $table->string('type_reaction', 20);
            $table->timestamp('created_at')->useCurrent();
            $table->foreign('publication_id')->references('id')->on('publications')->onDelete('cascade');
            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
            $table->unique(['publication_id', 'user_id']);
        });

        // Commentaires des publications.
        Schema::create('publication_comments', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('publication_id');
            $table->unsignedBigInteger('user_id');
            $table->text('contenu');
            $table->timestamp('created_at')->useCurrent();
            $table->foreign('publication_id')->references('id')->on('publications')->onDelete('cascade');
            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('publication_comments');
        Schema::dropIfExists('publication_reactions');
        Schema::dropIfExists('publications');
    }
};