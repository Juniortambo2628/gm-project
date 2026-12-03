<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Delete the countries collected by the old contact form (data
 * minimisation, at the owner's request). The form stopped asking for a
 * country in 2026_12_03_100000.
 *
 * Irreversible for the data: rolling back re-creates an empty column only.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasColumn('messages', 'country')) {
            Schema::table('messages', function (Blueprint $table) {
                $table->dropColumn('country');
            });
        }
    }

    public function down(): void
    {
        if (! Schema::hasColumn('messages', 'country')) {
            Schema::table('messages', function (Blueprint $table) {
                $table->string('country')->nullable()->after('email');
            });
        }
    }
};
