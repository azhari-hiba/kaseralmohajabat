<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

/**
 * Usage (run once on the server):
 *   php artisan db:seed --class=AdminSeeder
 *
 * Or add it to DatabaseSeeder if you want it to run with db:seed.
 */
class AdminSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => env('ADMIN_EMAIL', 'kaser.almohajabat1@gmail.com')],
            [
                'name'     => 'Admin',
                'password' => Hash::make(env('ADMIN_INIT_PASSWORD', 'Kaser.1234')),
            ]
        );

        $this->command->info('Admin user created/updated successfully.');
    }
}
