<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class NotificationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'userId' => $this->user_id,
            'type' => $this->type ?? 'nouveau_message',
            'message' => $this->message,
            'lu' => (bool) $this->lu,
            'creeLe' => $this->created_at,
        ];
    }
}
