<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class TwoFactorEmailWordingMigrationTest extends TestCase
{
    use RefreshDatabase;

    private function migration(): object
    {
        return require database_path('migrations/2026_12_02_120000_simplify_two_factor_email_wording.php');
    }

    private function insertTemplate(array $overrides = []): void
    {
        DB::table('mail_templates')->where('key', 'two_factor')->delete();
        DB::table('mail_templates')->insert(array_merge([
            'key' => 'two_factor',
            'name' => '2FA Secure Login Code',
            'subject' => 'Your Two-Factor Authentication (2FA) Code',
            'body' => "<h2>Secure Verification Code</h2>\n<p>Hello {name},</p>\n<p>Your administration portal requires multi-factor authentication. Please use the following one-time security verification code to authorize your login:</p>\n<div class=\"otp-box\">{code}</div>\n<p>This code will expire in 10 minutes. If you did not attempt to sign in, please update your account credentials immediately.</p>",
            'variables' => json_encode(['{name}', '{code}']),
            'is_active' => true,
            'created_at' => now(),
            'updated_at' => now(),
        ], $overrides));
    }

    public function test_updates_untouched_default_wording(): void
    {
        $this->insertTemplate();

        $this->migration()->up();

        $row = DB::table('mail_templates')->where('key', 'two_factor')->first();
        $this->assertSame('Your sign-in code', $row->subject);
        $this->assertStringContainsString('finish signing in to your website admin', $row->body);
    }

    public function test_leaves_edited_templates_alone(): void
    {
        $this->insertTemplate(['subject' => 'My own subject', 'body' => '<p>My own words {code}</p>']);

        $this->migration()->up();

        $row = DB::table('mail_templates')->where('key', 'two_factor')->first();
        $this->assertSame('My own subject', $row->subject);
        $this->assertSame('<p>My own words {code}</p>', $row->body);
    }
}
