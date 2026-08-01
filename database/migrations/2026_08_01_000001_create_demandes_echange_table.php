<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Table des demandes d'échange (alignée sur le type DemandeEchange du frontend).
     */
    public function up(): void
    {
        Schema::create('demandes_echange', function (Blueprint $table) {
            $table->id();
            $table->foreignId('demandeur_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('expert_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('competence_id')->constrained('skills')->cascadeOnDelete();
            $table->text('message')->nullable();
            $table->date('date_proposee')->nullable();
            $table->string('statut')->default('en_attente');
            $table->timestamp('created_at')->default(DB::raw('CURRENT_TIMESTAMP'));
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('demandes_echange');
    }
};
