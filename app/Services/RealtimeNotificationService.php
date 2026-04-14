<?php

namespace App\Services;

use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class RealtimeNotificationService
{
    /**
     * Broadcast a dashboard update to admins
     */
    public static function dashboardUpdated(array $metrics): void
    {
        broadcast(new Events\DashboardUpdated($metrics))->toOthers();
    }

    /**
     * Notify user of a new ticket assignment
     */
    public static function ticketAssignedToUser(int $userId, int $ticketId): void
    {
        broadcast(new Events\TicketAssigned($userId, $ticketId))->toOthers();
    }

    /**
     * Notify all about a new announcement
     */
    public static function announcementPublished(int $announcementId): void
    {
        broadcast(new Events\AnnouncementPublished($announcementId))->toOthers();
    }

    /**
     * Notify user of a permission change
     */
    public static function userPermissionsUpdated(int $userId): void
    {
        broadcast(new Events\UserPermissionsUpdated($userId))->toOthers();
    }

    /**
     * Group presence indicator
     */
    public static function userJoinedGroup(int $groupId, int $userId): void
    {
        broadcast(new Events\UserJoinedGroup($groupId, $userId))->toOthers();
    }
}

namespace App\Events;

use App\Models\User;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class DashboardUpdated implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(public array $metrics) {}

    public function broadcastOn(): Channel
    {
        return new PresenceChannel('dashboard.metrics');
    }

    public function broadcastAs(): string
    {
        return 'dashboard.updated';
    }

    public function broadcastWith(): array
    {
        return [
            'metrics' => $this->metrics,
            'timestamp' => now()->toIso8601String(),
        ];
    }
}

class TicketAssigned implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(
        public int $userId,
        public int $ticketId
    ) {}

    public function broadcastOn(): Channel
    {
        return new PrivateChannel("user.{$this->userId}");
    }

    public function broadcastAs(): string
    {
        return 'ticket.assigned';
    }

    public function broadcastWith(): array
    {
        return [
            'ticket_id' => $this->ticketId,
            'message' => 'You have been assigned a new ticket',
        ];
    }
}

class AnnouncementPublished implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(public int $announcementId) {}

    public function broadcastOn(): Channel
    {
        return new Channel('announcements.public');
    }

    public function broadcastAs(): string
    {
        return 'announcement.published';
    }

    public function broadcastWith(): array
    {
        return [
            'announcement_id' => $this->announcementId,
            'message' => 'New announcement published',
        ];
    }
}

class UserPermissionsUpdated implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(public int $userId) {}

    public function broadcastOn(): Channel
    {
        return new PrivateChannel("user.{$this->userId}");
    }

    public function broadcastAs(): string
    {
        return 'permissions.updated';
    }

    public function broadcastWith(): array
    {
        return [
            'message' => 'Your permissions have been updated',
            'action_required' => true,
        ];
    }
}

class UserJoinedGroup implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(
        public int $groupId,
        public int $userId
    ) {}

    public function broadcastOn(): Channel
    {
        return new PresenceChannel("group.{$this->groupId}.presence");
    }

    public function broadcastAs(): string
    {
        return 'user.joined';
    }

    public function broadcastWith(): array
    {
        return [
            'user_id' => $this->userId,
            'timestamp' => now()->toIso8601String(),
        ];
    }
}
