<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $categories = Category::all();

        foreach ($categories as $category) {
            Product::factory()
                ->count(35)
                ->create([
                    'category_id' => $category->id,
                    'collection' => $category->slug ?? $category->name_fr ?? 'general',
                ]);
        }
    }
}