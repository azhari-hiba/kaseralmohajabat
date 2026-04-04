<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            ['name_ar' => 'فساتين', 'name_fr' => 'ROBES', 'slug' => 'robes'],
            ['name_ar' => 'عبايات', 'name_fr' => 'ABAYAS', 'slug' => 'abayas'],
            ['name_ar' => 'أطقم', 'name_fr' => 'ENSEMBLES', 'slug' => 'ensembles'],
            ['name_ar' => 'بوركيني', 'name_fr' => 'BURKINIS', 'slug' => 'burkinis'],
            ['name_ar' => 'معاطف', 'name_fr' => 'MANTEAUX', 'slug' => 'manteaux'],
            ['name_ar' => 'خمارات', 'name_fr' => 'KHIMARS', 'slug' => 'khimars'],
            ['name_ar' => 'أوشحة ونيقابات', 'name_fr' => 'FOULARDS & NIQABS', 'slug' => 'foulards-niqabs'],
            ['name_ar' => 'قفازات', 'name_fr' => 'GANTS', 'slug' => 'gants'],
            ['name_ar' => 'أوشحة', 'name_fr' => 'ECHARPES', 'slug' => 'echarpes'],
            ['name_ar' => 'حقائب', 'name_fr' => 'SACS', 'slug' => 'sacs'],
            ['name_ar' => 'بخور', 'name_fr' => 'BOKHOUR', 'slug' => 'bokhour'],
            ['name_ar' => 'عطور', 'name_fr' => 'PARFUMS', 'slug' => 'parfums'],
        ];

        foreach ($categories as $category) {
            Category::updateOrCreate(
                ['slug' => $category['slug']],
                $category
            );
        }
    }
}