<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class TicketResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id' => $this->id,
            'code' => $this->code,
            'subject' => $this->subject,
            'description' => $this->description,
            'category' => $this->category,
            'status' => $this->status,
            'priority' => $this->priority,
            'sla_due_at' => $this->sla_due_at,
            'created_at' => $this->created_at,
            'assigned_to' => $this->assigned_to,
            'messages' => $this->whenLoaded('messages', fn () => $this->messages->map(function ($message) {
                return [
                    'id' => $message->id,
                    'message' => $message->message,
                    'is_internal' => $message->is_internal,
                    'created_at' => $message->created_at,
                    'author' => optional($message->user)->name ?? 'N/A',
                ];
            })),
        ];
    }
}
