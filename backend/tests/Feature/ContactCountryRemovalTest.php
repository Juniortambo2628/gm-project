<?php

namespace Tests\Feature;

use App\Models\MailTemplate;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class ContactCountryRemovalTest extends TestCase
{
    use RefreshDatabase;

    public function test_contact_form_does_not_store_a_country(): void
    {
        $this->postJson('/api/messages', [
            'name' => 'Kofi Mensah',
            'email' => 'kofi@example.com',
            'country' => 'Ghana',
            'subject' => 'MBA coaching',
            'content' => 'Hello',
        ])->assertSuccessful();

        $this->assertDatabaseHas('messages', ['email' => 'kofi@example.com']);
    }

    public function test_stored_countries_are_deleted(): void
    {
        $this->assertFalse(Schema::hasColumn('messages', 'country'));
    }

    public function test_default_inquiry_email_has_no_country(): void
    {
        $default = collect(MailTemplate::defaultTemplates())->firstWhere('key', 'inquiry_received');

        $this->assertStringNotContainsString('{country}', $default['body']);
        $this->assertNotContains('{country}', $default['variables']);
    }

    public function test_migration_removes_country_from_stored_email_and_can_be_undone(): void
    {
        $oldBody = "<div class=\"panel\">\n    <strong>Name:</strong> {name}<br>\n    <strong>Subject:</strong> {subject}<br>\n    <strong>Country:</strong> {country}\n</div>";
        DB::table('mail_templates')->where('key', 'inquiry_received')->delete();
        DB::table('mail_templates')->insert([
            'key' => 'inquiry_received',
            'name' => 'New Inquiry Notification (Admin)',
            'subject' => 'New Website Inquiry: {subject}',
            'body' => $oldBody,
            'variables' => json_encode(['{name}', '{email}', '{subject}', '{country}', '{message}']),
            'is_active' => true,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $migration = require database_path('migrations/2026_12_03_100000_stop_collecting_contact_country.php');
        $migration->up();

        $row = DB::table('mail_templates')->where('key', 'inquiry_received')->first();
        $this->assertStringNotContainsString('{country}', $row->body);
        $this->assertSame(['{name}', '{email}', '{subject}', '{message}'], json_decode($row->variables, true));

        $migration->down();

        $row = DB::table('mail_templates')->where('key', 'inquiry_received')->first();
        $this->assertSame($oldBody, $row->body);
        $this->assertContains('{country}', json_decode($row->variables, true));
    }
}
