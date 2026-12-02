<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Lets the blog feature articles published elsewhere: a card with the title,
 * a short excerpt, an image and the source's logo, linking to the original.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('blog_posts', function (Blueprint $table) {
            $table->string('type')->default('original')->after('slug'); // original, external
            $table->string('external_url', 2048)->nullable()->after('type');
            $table->string('source_name')->nullable()->after('external_url');
            $table->string('source_logo_path')->nullable()->after('source_name');
            $table->longText('content')->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('blog_posts', function (Blueprint $table) {
            $table->dropColumn(['type', 'external_url', 'source_name', 'source_logo_path']);
        });
    }
};
