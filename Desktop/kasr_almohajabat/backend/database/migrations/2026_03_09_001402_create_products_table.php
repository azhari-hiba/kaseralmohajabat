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
        $table->string('name_ar'); 
        $table->string('name_fr'); 
        $table->text('description_ar')->nullable();
        $table->text('description_fr')->nullable();
        $table->decimal('price', 8, 2);
        $table->integer('stock')->default(0); 
        $table->string('collection'); 
        $table->json('images')->nullable(); 
        $table->json('sizes')->nullable(); 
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
