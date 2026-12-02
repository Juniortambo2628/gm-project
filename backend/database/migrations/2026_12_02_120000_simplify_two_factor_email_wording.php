<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Plain-English wording for the admin sign-in code email. Only rows that
 * still hold the old default are updated, so edits made in the admin stay.
 */
return new class extends Migration
{
    private const OLD = [
        'name' => '2FA Secure Login Code',
        'subject' => 'Your Two-Factor Authentication (2FA) Code',
        'body' => <<<'HTML'
<h2>Secure Verification Code</h2>
<p>Hello {name},</p>
<p>Your administration portal requires multi-factor authentication. Please use the following one-time security verification code to authorize your login:</p>
<div class="otp-box">{code}</div>
<p>This code will expire in 10 minutes. If you did not attempt to sign in, please update your account credentials immediately.</p>
HTML,
    ];

    private const NEW = [
        'name' => 'Admin Sign-in Code',
        'subject' => 'Your sign-in code',
        'body' => <<<'HTML'
<h2>Your sign-in code</h2>
<p>Hello {name},</p>
<p>Use this code to finish signing in to your website admin:</p>
<div class="otp-box">{code}</div>
<p>The code expires in 10 minutes. If you didn't try to sign in, please change your password straight away.</p>
HTML,
    ];

    public function up(): void
    {
        $this->swap(self::OLD, self::NEW);
    }

    public function down(): void
    {
        $this->swap(self::NEW, self::OLD);
    }

    private function swap(array $from, array $to): void
    {
        if (! DB::getSchemaBuilder()->hasTable('mail_templates')) {
            return;
        }

        foreach (['name', 'subject', 'body'] as $field) {
            DB::table('mail_templates')
                ->where('key', 'two_factor')
                ->where($field, $from[$field])
                ->update([$field => $to[$field], 'updated_at' => now()]);
        }
    }
};
