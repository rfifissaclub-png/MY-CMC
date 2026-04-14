<?php

namespace App\Support;

use Illuminate\Support\Facades\Cache;

class CacheHelper
{
    public static function forgetDashboard(): void
    {
        self::flushTagOrKeys(['dashboard', 'admin', 'direction', 'chef_pole', 'formateur', 'stagiaire'], [
            'dashboard:admin',
            'dashboard:direction',
            'dashboard:chef_pole',
        ]);
    }

    public static function forgetDashboardForUser(int $userId): void
    {
        self::flushTagOrKeys(['dashboard', 'formateur', 'stagiaire'], [
            "dashboard:formateur:{$userId}",
            "dashboard:stagiaire:{$userId}",
        ]);
    }

    public static function forgetRbac(): void
    {
        self::flushTagOrKeys(['rbac'], [
            'rbac:roles_with_permissions',
            'rbac:permissions',
        ]);
    }

    public static function forgetReference(): void
    {
        self::flushTagOrKeys(['reference'], [
            'reference:lists',
        ]);
    }

    public static function forgetReports(): void
    {
        self::flushTagOrKeys(['reports', 'reports:global', 'reports:filiere', 'reports:groupe', 'reports:pole', 'reports:year'], [
            'reports:dashboards',
        ]);
    }

    public static function forgetAnnouncements(): void
    {
        self::flushTagOrKeys(['announcements'], [
            'announcements:targeted',
        ]);
    }

    public static function forgetDocuments(): void
    {
        self::flushTagOrKeys(['documents'], [
            'documents:index',
        ]);
    }

    public static function forgetUsers(): void
    {
        self::flushTagOrKeys(['users'], [
            'users:index',
        ]);
    }

    public static function forgetTickets(): void
    {
        self::flushTagOrKeys(['tickets'], [
            'tickets:index',
        ]);
    }

    public static function forgetLearning(): void
    {
        self::flushTagOrKeys(['learning'], [
            'learning:courses',
            'learning:recommendations',
            'learning:profile',
        ]);
    }

    private static function flushTagOrKeys(array $tags, array $keys): void
    {
        $store = Cache::getStore();
        if (method_exists($store, 'tags')) {
            Cache::tags($tags)->flush();
        }

        foreach ($keys as $key) {
            Cache::forget($key);
        }
    }
}
