<?php

namespace App\Traits;

use Illuminate\Database\Eloquent\Builder;

trait AppliesApiQuery
{
    protected function perPage(): int
    {
        $perPage = (int) request()->integer('per_page', 15);
        return max(1, min(100, $perPage));
    }

    protected function applySort(Builder $query, array $allowed, string $default = 'created_at', string $defaultDir = 'desc'): Builder
    {
        $sortBy = (string) request()->query('sort_by', $default);
        $sortDir = strtolower((string) request()->query('sort_dir', $defaultDir)) === 'asc' ? 'asc' : 'desc';

        if (!in_array($sortBy, $allowed, true)) {
            $sortBy = $default;
        }

        return $query->orderBy($sortBy, $sortDir);
    }

    protected function applySearch(Builder $query, array $columns, string $param = 'search'): Builder
    {
        $term = trim((string) request()->query($param, ''));
        if ($term === '') {
            return $query;
        }

        return $query->where(function (Builder $inner) use ($columns, $term) {
            foreach ($columns as $column) {
                $inner->orWhere($column, 'ILIKE', '%'.$term.'%');
            }
        });
    }

    protected function applyEquals(Builder $query, array $map): Builder
    {
        foreach ($map as $param => $column) {
            $value = request()->query($param);
            if ($value !== null && $value !== '') {
                $query->where($column, $value);
            }
        }

        return $query;
    }
}

