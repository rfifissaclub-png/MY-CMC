<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'phone' => $this->phone,
            'status' => $this->status,
            'is_active' => $this->status === 'active' && $this->deactivated_at === null,
            'deactivated_at' => optional($this->deactivated_at)->toISOString(),
            'must_reset_password' => (bool) $this->must_reset_password,
            'created_at' => optional($this->created_at)->toISOString(),
            'roles' => $this->roles->pluck('name'),
        ];
    }
}
