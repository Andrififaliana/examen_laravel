<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Images d'une publication du fil d'actualité (comme sur les réseaux
        // sociaux : plusieurs photos par message, ordonnées par position).
        Schema::create('publication_images', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('publication_id');
            // Chemin relatif sur le disque « public » (storage/app/public),
            // ex. publications/12/img-abc123.jpg
            $table->string('chemin', 255);
            $table->unsignedInteger('position')->default(0);
            $table->timestamp('created_at')->useCurrent();
            $table->foreign('publication_id')->references('id')->on('publications')->onDelete('cascade');
            $table->index(['publication_id', 'position']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('publication_images');
    }
};