<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Leads replace the contact messages. Existing messages are copied over
     * before their table is dropped.
     */
    public function up(): void
    {
        Schema::create('leads', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('name', 100);
            $table->string('email')->nullable();
            $table->string('phone')->nullable();
            $table->string('service');
            $table->text('need')->nullable();
            $table->string('source');
            $table->string('locale', 2)->default('id');
            $table->string('stage')->default('new')->index();
            $table->string('lost_reason')->nullable();
            $table->decimal('value', 15, 2)->nullable();
            $table->date('follow_up_on')->nullable()->index();
            $table->timestamp('won_at')->nullable();
            $table->timestamp('emailed_at')->nullable();
            $table->foreignUuid('owner_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignUuid('project_id')->nullable()->unique()->constrained()->nullOnDelete();
            $table->timestamps();
            $table->index('updated_at');
        });

        Schema::create('lead_activities', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('lead_id')->constrained()->cascadeOnDelete();
            $table->foreignUuid('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('stage')->nullable(); // null = a note without a stage change
            $table->text('note')->nullable();
            $table->timestamps();
        });

        DB::table('contact_messages')->orderBy('id')->each(function (object $message) {
            DB::table('leads')->insert([
                'id' => $message->id,
                'name' => $message->name,
                'email' => $message->email,
                'service' => $message->service,
                'need' => $message->message,
                'source' => 'form',
                'emailed_at' => $message->emailed_at,
                'created_at' => $message->created_at,
                'updated_at' => $message->created_at,
            ]);
        });

        Schema::drop('contact_messages');
    }

    public function down(): void
    {
        Schema::create('contact_messages', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('name', 100);
            $table->string('email');
            $table->string('service');
            $table->text('message');
            $table->timestamp('emailed_at')->nullable();
            $table->timestamps();
            $table->index('created_at');
        });

        DB::table('leads')
            ->where('source', 'form')
            ->whereNotNull(['email', 'need'])
            ->orderBy('id')
            ->each(function (object $lead) {
                DB::table('contact_messages')->insert([
                    'id' => $lead->id,
                    'name' => $lead->name,
                    'email' => $lead->email,
                    'service' => $lead->service,
                    'message' => $lead->need,
                    'emailed_at' => $lead->emailed_at,
                    'created_at' => $lead->created_at,
                    'updated_at' => $lead->updated_at,
                ]);
            });

        Schema::drop('lead_activities');
        Schema::drop('leads');
    }
};
