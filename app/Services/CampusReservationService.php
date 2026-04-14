<?php

namespace App\Services;

use App\Models\CampusReservation;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class CampusReservationService
{
    public function store(array $data, User $user): CampusReservation
    {
        return DB::transaction(function () use ($data, $user) {
            $overlap = CampusReservation::query()
                ->where('resource_id', $data['resource_id'])
                ->whereIn('status', ['pending', 'approved'])
                ->where(function ($q) use ($data) {
                    $q->whereBetween('starts_at', [$data['starts_at'], $data['ends_at']])
                        ->orWhereBetween('ends_at', [$data['starts_at'], $data['ends_at']])
                        ->orWhere(function ($sub) use ($data) {
                            $sub->where('starts_at', '<=', $data['starts_at'])
                                ->where('ends_at', '>=', $data['ends_at']);
                        });
                })
                ->exists();

            if ($overlap) {
                throw new \RuntimeException('Resource already reserved for the selected time.');
            }

            return CampusReservation::create([
                'resource_id' => $data['resource_id'],
                'requested_by' => $user->id,
                'starts_at' => $data['starts_at'],
                'ends_at' => $data['ends_at'],
                'purpose' => $data['purpose'] ?? null,
                'status' => 'pending',
                'requested_at' => Carbon::now(),
            ]);
        });
    }

    public function approve(CampusReservation $reservation, User $user): CampusReservation
    {
        $reservation->update([
            'status' => 'approved',
            'approved_by' => $user->id,
            'decided_at' => now(),
        ]);
        return $reservation;
    }

    public function reject(CampusReservation $reservation, User $user): CampusReservation
    {
        $reservation->update([
            'status' => 'rejected',
            'approved_by' => $user->id,
            'decided_at' => now(),
        ]);
        return $reservation;
    }

    public function cancel(CampusReservation $reservation): CampusReservation
    {
        $reservation->update([
            'status' => 'cancelled',
            'decided_at' => now(),
        ]);
        return $reservation;
    }
}
