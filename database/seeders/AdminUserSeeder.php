<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::firstOrCreate(
            ['email' => 'admin@cmc.local'],
            [
                'name' => 'Admin',
                'password' => Hash::make('password'),
                'status' => 'active'
            ]
        );
        $user->assignRole('Admin');
    }
}
