<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class ProductFactory extends Factory
{
    public function definition(): array
    {
        $collections = ['abayas', 'khimars', 'ensembles', 'sacs', 'parfums', 'niqabs'];

        $images = [
            'products/5v5RvddujgnQxpVeqpwCr4xkyRRXHbIK66af4Sg6.jpg',
            'products/BdT9UtYsYXuI3X94YM6uKrO172rhrpLPHAKdOG4f.jpg',
            'products/l5eN6Hm4rR92PcWUheVg83mRPnCRr3AIfuQbP1f6.jpg',
            'products/xf6gp7oWwMLqpY6tghEdxZwBQ9XxLAgTFW3qhyj3.jpg',
        ];

        $sizesPool = [
            ['S', 'M', 'L'],
            ['M', 'L', 'XL'],
            ['52', '54', '56', '58'],
            ['Standard'],
            [],
        ];

        return [
            'name_ar' => 'منتج ' . fake()->unique()->numberBetween(100, 9999),
            'name_fr' => 'Produit ' . fake()->unique()->numberBetween(100, 9999),
            'description_ar' => 'وصف تجريبي للمنتج بجودة ممتازة وتصميم أنيق.',
            'description_fr' => 'Description test du produit avec une belle qualité et un design élégant.',
            'price' => fake()->numberBetween(120, 450),
            'stock' => fake()->numberBetween(0, 30),
            'collection' => fake()->randomElement($collections),
            'images' => fake()->randomElements($images, fake()->numberBetween(1, 3)),
            'sizes' => fake()->randomElement($sizesPool),
            'is_active' => true,
        ];
    }
}