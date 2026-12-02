<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Adds a display-only "regular" price shown struck through next to the
 * offer price. Checkout always charges `price`.
 *
 * At the client's request, the paid MBA and consulting packages are listed
 * at a regular rate of £150 with the current price shown as the offer.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('services', function (Blueprint $table) {
            $table->decimal('compare_at_price', 8, 2)->nullable()->after('price');
        });

        DB::table('services')
            ->whereIn('type', ['mba', 'consulting'])
            ->whereNull('compare_at_price')
            ->where('price', '<', 150)
            ->update(['compare_at_price' => 150, 'updated_at' => now()]);
    }

    public function down(): void
    {
        Schema::table('services', function (Blueprint $table) {
            $table->dropColumn('compare_at_price');
        });
    }
};
