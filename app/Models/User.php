<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;
use Illuminate\Notifications\Notifiable;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $table = 'users';

    protected $fillable = [
        'nom',
        'prenom',
        'email',
        'password',
        'photo_url',
        'biographie',
        'role',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    /** Compétences publiées par l'utilisateur. */
    public function competences()
    {
        return $this->hasMany(Skill::class, 'user_id');
    }

    /** Besoins d'apprentissage de l'utilisateur. */
    public function besoins()
    {
        return $this->hasMany(LearningNeed::class, 'user_id');
    }

    /** Échanges où l'utilisateur est demandeur. */
    public function echangesDemandeur()
    {
        return $this->hasMany(Exchange::class, 'requester_id');
    }

    /** Échanges où l'utilisateur est expert. */
    public function echangesExpert()
    {
        return $this->hasMany(Exchange::class, 'expert_id');
    }

    /** Cache des avis reçus pour la requête en cours (évite le N+1). */
    private ?\Illuminate\Database\Eloquent\Collection $avisRecusCache = null;

    /** Agrégats pré-chargés en masse (requête en cours) : user id → données. */
    private static ?array $agregatsPrecharges = null;

    /**
     * Pré-charge en 3 requêtes les agrégats (avis reçus, échanges) de tous les
     * utilisateurs. Élimine le N+1 de GET /users (34 requêtes → 3).
     */
    public static function prechargeAgregats(\Illuminate\Database\Eloquent\Collection $users): void
    {
        if (self::$agregatsPrecharges !== null) {
            return;
        }

        $ids = $users->pluck('id');

        // 1) Tous les échanges impliquant ces utilisateurs.
        $echanges = Exchange::whereIn('requester_id', $ids)
            ->orWhereIn('expert_id', $ids)
            ->get(['id', 'requester_id', 'expert_id']);

        $echangesParUser = [];
        $participantsParEchange = [];
        foreach ($echanges as $e) {
            $echangesParUser[$e->requester_id][] = $e->id;
            $echangesParUser[$e->expert_id][] = $e->id;
            $participantsParEchange[$e->id] = [$e->requester_id, $e->expert_id];
        }

        // 2) Tous les avis postés sur ces échanges.
        $avis = Review::whereIn('exchange_id', $echanges->pluck('id'))
            ->orderByDesc('created_at')
            ->get();

        // 3) Répartition des avis reçus par utilisateur (hors ses propres avis).
        $avisParUser = [];
        foreach ($avis as $r) {
            foreach ($participantsParEchange[$r->exchange_id] ?? [] as $uid) {
                if ((int) $uid !== (int) $r->auteur_id) {
                    $avisParUser[$uid][] = $r;
                }
            }
        }

        self::$agregatsPrecharges = [
            'avis' => $avisParUser,
            'echanges' => $echangesParUser,
        ];
    }

    /** Avis reçus : avis postés sur des échanges auxquels l'utilisateur a participé. */
    public function avisRecus()
    {
        if (self::$agregatsPrecharges !== null) {
            return collect(self::$agregatsPrecharges['avis'][$this->id] ?? []);
        }

        if ($this->avisRecusCache === null) {
            $exchangeIds = Exchange::where('requester_id', $this->id)
                ->orWhere('expert_id', $this->id)
                ->pluck('id');

            $this->avisRecusCache = Review::whereIn('exchange_id', $exchangeIds)
                ->where('auteur_id', '!=', $this->id)
                ->orderByDesc('created_at')
                ->get();
        }

        return $this->avisRecusCache;
    }

    /** Nombre d'échanges auxquels l'utilisateur a participé. */
    public function nbEchanges(): int
    {
        if (self::$agregatsPrecharges !== null) {
            return count(self::$agregatsPrecharges['echanges'][$this->id] ?? []);
        }

        return Exchange::where('requester_id', $this->id)
            ->orWhere('expert_id', $this->id)
            ->count();
    }

    /** Nombre d'avis reçus. */
    public function nbAvis(): int
    {
        return $this->avisRecus()->count();
    }

    /** Note moyenne (0 à 5) calculée sur les avis reçus. */
    public function noteMoyenne(): float
    {
        $avg = $this->avisRecus()->avg('note');
        return round((float) $avg, 1);
    }
}
