<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\TestimonialController;

Route::apiResource('categories', CategoryController::class);
Route::apiResource('products', ProductController::class);

Route::get('/category/{slug}', [ProductController::class, 'getProductsByCategory']);

Route::prefix('orders')->group(function () {
    Route::post('/', [OrderController::class, 'store']);
    Route::get('/', [OrderController::class, 'index']);
    Route::put('/{id}/confirm', [OrderController::class, 'confirm']);
    Route::delete('/{id}', [OrderController::class, 'destroy']);
});

Route::get('/testimonials', [TestimonialController::class, 'index']);
Route::get('/admin/testimonials', [TestimonialController::class, 'adminIndex']);
Route::post('/admin/testimonials', [TestimonialController::class, 'store']);
Route::post('/admin/testimonials/{id}', [TestimonialController::class, 'update']);
Route::delete('/admin/testimonials/{id}', [TestimonialController::class, 'destroy']);