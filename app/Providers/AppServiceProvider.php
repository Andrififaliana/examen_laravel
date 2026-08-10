<?php

namespace App\Providers;

use Carbon\Carbon;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Le frontend attend des tableaux/objets bruts (ex. /competences → []),
        // pas le wrapping Laravel par défaut {"data": [...]}.
        JsonResource::withoutWrapping();

        // Les dates sérialisées (created_at, etc.) doivent embarquer leur fuseau
        // (ex. « 2026-08-10T14:31:06+03:00 »). Sans offset, `new Date(...)` du
        // frontend interprète la valeur dans le fuseau local du navigateur et les
        // temps relatifs (« il y a X min ») deviennent faux — vus comme « il y a
        // 3 h » ou « il y a 57 ans ».
        Carbon::serializeUsing(function (Carbon $date) {
            return $date->toIso8601String();
        });
    }
}
