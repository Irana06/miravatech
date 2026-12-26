<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('quotations', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('lead_id')->constrained()->cascadeOnDelete();
            $table->string('number')->unique();
            $table->string('locale', 2);
            $table->json('items');
            $table->unsignedBigInteger('discount')->default(0);
            $table->decimal('tax_rate', 5, 2)->default(0);
            $table->text('terms')->nullable();
            $table->date('valid_until');
            $table->timestamp('sent_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('quotations');
    }
};
