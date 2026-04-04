<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Product extends Model
{
    use HasFactory;

    protected $fillable = [
        'category_id',
        'name_ar',
        'name_fr',
        'description_ar',
        'description_fr',
        'price',
        'stock',
        'collection',
        'images',
        'sizes',
        'is_active',
        'old_price'
    ];

    protected $casts = [
        'images' => 'array',
        'sizes' => 'array',
        'is_active' => 'boolean',
        'price' => 'decimal:2',
        'old_price' => 'decimal:2',
    ];

    public function category()
    {
        return $this->belongsTo(Category::class);
    }
}