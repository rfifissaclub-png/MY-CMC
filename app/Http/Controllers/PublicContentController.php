<?php

namespace App\Http\Controllers;

use App\Models\Pole;
use App\Traits\ApiResponse;

class PublicContentController extends Controller
{
    use ApiResponse;
    public function poles()
    {
        $poles = Pole::query()
            ->with('filieres')
            ->orderBy('name')
            ->get()
            ->map(function ($pole) {
                return [
                    'id' => $pole->id,
                    'name' => $pole->name,
                    'code' => $pole->code,
                    'description' => $pole->description,
                    'filieres' => $pole->filieres->map(fn ($f) => [
                        'id' => $f->id,
                        'name' => $f->name,
                        'code' => $f->code,
                        'level' => $f->level,
                        'description' => $f->description,
                    ]),
                ];
            });

        return $this->success($poles);
    }

    /**
     * Détail d’un pôle référencé en base : {identifier} = id numérique ou code (ex. POL-DIG-01).
     */
    public function poleShow(string $identifier)
    {
        $pole = ctype_digit($identifier)
            ? Pole::query()->with('filieres')->find((int) $identifier)
            : Pole::query()->with('filieres')->where('code', $identifier)->first();

        if (! $pole) {
            return $this->error('Pole introuvable', 404);
        }

        return $this->success([
            'id' => $pole->id,
            'name' => $pole->name,
            'code' => $pole->code,
            'description' => $pole->description,
            'filieres' => $pole->filieres->map(fn ($f) => [
                'id' => $f->id,
                'name' => $f->name,
                'code' => $f->code,
                'level' => $f->level,
                'description' => $f->description,
            ]),
        ]);
    }
}
