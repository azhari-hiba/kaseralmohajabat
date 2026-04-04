<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
{
    Schema::create('products', function (Blueprint $table) {
        $table->id();
        $table->foreignId('category_id')->constrained('categories')->onDelete('cascade');
        $table->string('name_ar'); // السمية بالعربية
        $table->string('name_fr'); // السمية بالفرنسية
        $table->text('description_ar')->nullable();
        $table->text('description_fr')->nullable();
        $table->decimal('price', 8, 2);
        $table->integer('stock')->default(0); // واش disponible ولا rupture
        $table->string('collection'); // (Abayas, Khimars, Sacs...)
        $table->json('images')->nullable(); // هنا غنخزنو روابط التصاور ديال الألوان
        $table->json('sizes')->nullable(); // [S, M, L, XL, Standard]
        $table->boolean('is_active')->default(true);
        $table->timestamps();
    });
}
    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
