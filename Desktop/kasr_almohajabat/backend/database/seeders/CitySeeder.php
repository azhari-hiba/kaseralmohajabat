<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class CitySeeder extends Seeder
{
    public function run(): void
    {
        $cities = [
            ['name_ar' => 'الدار البيضاء', 'name_fr' => 'Casablanca', 'shipping_price' => 20],
            ['name_ar' => 'المحمدية', 'name_fr' => 'Mohammedia', 'shipping_price' => 30],
            ['name_ar' => 'دار بوعزة', 'name_fr' => 'Dar Bouazza', 'shipping_price' => 30],
            ['name_ar' => 'حد السوالم', 'name_fr' => 'Had Soualem', 'shipping_price' => 30],
            ['name_ar' => 'مديونة', 'name_fr' => 'Mediouna', 'shipping_price' => 30],
            ['name_ar' => 'الشلالات', 'name_fr' => 'Chllalat', 'shipping_price' => 30],
            ['name_ar' => 'عين حرودة', 'name_fr' => 'Ain Harrouda', 'shipping_price' => 30],
            ['name_ar' => 'باقي المدن', 'name_fr' => 'Autres villes', 'shipping_price' => 35],
        ];

        foreach ($cities as $city) {
            DB::table('cities')->updateOrInsert(
                ['name_fr' => $city['name_fr']],
                $city
            );
        }
    }
}