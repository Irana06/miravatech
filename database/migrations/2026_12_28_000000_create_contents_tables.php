<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * The texts themselves start from database/data/content, so only the
     * portfolio order is written here.
     */
    public function up(): void
    {
        // One row per save: the newest row of a key is live, the older ones are its history.
        Schema::create('contents', function (Blueprint $table) {
            $table->id();
            $table->string('key', 100);
            $table->json('data');
            $table->foreignUuid('user_id')->nullable()->constrained()->nullOnDelete();
            $table->timestamps();
            $table->index(['key', 'id']);
        });

        Schema::create('portfolio_items', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 60)->unique();
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('published')->default(false);
            $table->timestamps();
        });

        foreach (['monshika', 'otosora', 'finsight', 'founder-portfolio', 'cofounder-portfolio'] as $order => $slug) {
            DB::table('portfolio_items')->insert([
                'slug' => $slug,
                'sort_order' => $order,
                'published' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('portfolio_items');
        Schema::dropIfExists('contents');
    }
};
