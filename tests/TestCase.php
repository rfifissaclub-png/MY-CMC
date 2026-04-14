<?php

namespace Tests;

use Database\Seeders\DatabaseSeeder;
use Database\Seeders\RolesPermissionsSeeder;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Illuminate\Foundation\Testing\RefreshDatabaseState;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Spatie\Permission\PermissionRegistrar;
use Spatie\Permission\Models\Role;

abstract class TestCase extends BaseTestCase
{
    protected static bool $seeded = false;

    public function seed($class = DatabaseSeeder::class): void
    {
        $seeder = $this->app->make($class);
        $seeder->run();
    }

    protected function setUp(): void
    {
        parent::setUp();

        if (! RefreshDatabaseState::$migrated) {
            $reuseSchema = filter_var(env('TEST_REUSE_SCHEMA', true), FILTER_VALIDATE_BOOL);
            if ($reuseSchema && Schema::hasTable('users')) {
                RefreshDatabaseState::$migrated = true;
            } else {
                Artisan::call('migrate:fresh', ['--force' => true]);
                RefreshDatabaseState::$migrated = true;
            }
        }

        Cache::flush();
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        if (! static::$seeded) {
            $this->seed(RolesPermissionsSeeder::class);
            foreach (['Admin', 'Direction', 'Chef de pole', 'Formateur', 'Stagiaire'] as $roleName) {
                Role::findOrCreate($roleName, 'web');
            }
            static::$seeded = true;
        }

        DB::beginTransaction();
        $this->beforeApplicationDestroyed(static function (): void {
            DB::rollBack();
        });
    }
}
