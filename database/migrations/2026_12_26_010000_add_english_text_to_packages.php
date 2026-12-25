<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('product_categories', function (Blueprint $table) {
            $table->string('name_en')->nullable()->after('name');
        });

        Schema::table('products', function (Blueprint $table) {
            $table->string('name_en')->nullable()->after('name');
            $table->string('tagline_en')->nullable()->after('tagline');
            $table->json('features_en')->nullable()->after('features');
        });

        // Packages that already exist get their English text here, because
        // running the seeder again would reset text edited in the admin panel.
        $english = require database_path('data/packages_en.php');

        foreach ($english['categories'] as $slug => $name) {
            DB::table('product_categories')->where('slug', $slug)->update(['name_en' => $name]);
        }

        foreach ($english['products'] as $slug => $text) {
            DB::table('products')->where('slug', $slug)->update([
                'name_en' => $text['name_en'] ?? null,
                'tagline_en' => $text['tagline_en'],
                'features_en' => json_encode($text['features_en']),
            ]);
        }
    }

    public function down(): void
    {
        Schema::table('product_categories', fn (Blueprint $table) => $table->dropColumn('name_en'));
        Schema::table('products', fn (Blueprint $table) => $table->dropColumn(['name_en', 'tagline_en', 'features_en']));
    }
};
