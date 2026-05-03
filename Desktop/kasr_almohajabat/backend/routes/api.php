<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\TestimonialController;
use App\Http\Controllers\Api\AuthController;

// ─── Auth ────────────────────────────────────────────────────────────────────
Route::post('/admin/login',  [AuthController::class, 'login']);
Route::post('/admin/logout', [AuthController::class, 'logout'])->middleware('auth:sanctum');

// ─── Public routes ────────────────────────────────────────────────────────────
Route::apiResource('categories', CategoryController::class);
Route::apiResource('products',   ProductController::class);

Route::get('/category/{slug}', [ProductController::class, 'getProductsByCategory']);

Route::prefix('orders')->group(function () {
    Route::post('/',             [OrderController::class, 'store']);
    Route::get('/',              [OrderController::class, 'index']);
    Route::put('/{id}/confirm',  [OrderController::class, 'confirm']);
    Route::delete('/{id}',       [OrderController::class, 'destroy']);
});

Route::get('/testimonials', [TestimonialController::class, 'index']);

// ─── Admin routes (protected by Sanctum token) ───────────────────────────────
Route::middleware('auth:sanctum')->prefix('admin')->group(function () {
    Route::get('/testimonials',       [TestimonialController::class, 'adminIndex']);
    Route::post('/testimonials',      [TestimonialController::class, 'store']);
    Route::post('/testimonials/{id}', [TestimonialController::class, 'update']);
    Route::delete('/testimonials/{id}', [TestimonialController::class, 'destroy']);
});
