<?php

namespace App\Services;

use App\Models\Announcement;
use App\Models\AnnouncementRead;
use App\Models\AnnouncementTarget;

class AnnouncementService
{
    public function store(array $data, $user): Announcement
    {
        $announcement = Announcement::create([
            'title' => $data['title'],
            'body' => $data['body'],
            'created_by' => $user->id,
            'publish_at' => $data['publish_at'] ?? null,
            'expires_at' => $data['expires_at'] ?? null,
            'status' => 'draft',
        ]);

        foreach ($data['targets'] ?? [] as $target) {
            AnnouncementTarget::create([
                'announcement_id' => $announcement->id,
                'target_type' => $target['type'],
                'target_id' => $target['id'],
            ]);
        }

        return $announcement;
    }

    public function update(Announcement $announcement, array $data): Announcement
    {
        $announcement->update($data);
        return $announcement;
    }

    public function publish(Announcement $announcement, $user): Announcement
    {
        $announcement->update(['status' => 'published', 'publish_at' => now()]);
        return $announcement;
    }

    public function targetedForUser($user, int $perPage = 15, bool $simple = false)
    {
        $query = Announcement::query()
            ->select(['id', 'title', 'body', 'status', 'publish_at', 'created_at'])
            ->where('status', 'published')
            ->where(function ($q) {
                $q->whereNull('publish_at')->orWhere('publish_at', '<=', now());
            })
            ->where(function ($q) {
                $q->whereNull('expires_at')->orWhere('expires_at', '>=', now());
            })
            ->orderByDesc('publish_at')
            ->orderByDesc('created_at');

        return $simple ? $query->simplePaginate($perPage) : $query->paginate($perPage);
    }

    public function markRead(Announcement $announcement, $user): void
    {
        AnnouncementRead::updateOrCreate(
            [
                'announcement_id' => $announcement->id,
                'user_id' => $user->id,
            ],
            ['read_at' => now()]
        );
    }

    public function stats(Announcement $announcement): array
    {
        $query = AnnouncementRead::query()->where('announcement_id', $announcement->id);

        return [
            'announcement_id' => $announcement->id,
            'total_reads' => (int) $query->count(),
            'last_read_at' => optional($query->latest('read_at')->first())->read_at,
        ];
    }
}
