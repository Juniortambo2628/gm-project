<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * The contact form no longer asks for a country (collect only what is
 * needed). Remove the Country line from the stored admin notification email,
 * which would otherwise show a literal "{country}".
 *
 * The messages.country column and any values already in it are left alone:
 * deleting existing data is a separate decision.
 */
return new class extends Migration
{
    private const WITH_COUNTRY = "{subject}<br>\n    <strong>Country:</strong> {country}\n";

    private const WITHOUT_COUNTRY = "{subject}\n";

    public function up(): void
    {
        $this->rewrite(fn (string $body) => str_replace(self::WITH_COUNTRY, self::WITHOUT_COUNTRY, $body), function (array $vars) {
            return array_values(array_filter($vars, fn ($v) => $v !== '{country}'));
        });
    }

    public function down(): void
    {
        $this->rewrite(function (string $body) {
            return str_contains($body, '{country}') ? $body : str_replace(self::WITHOUT_COUNTRY, self::WITH_COUNTRY, $body);
        }, function (array $vars) {
            if (in_array('{country}', $vars, true)) {
                return $vars;
            }
            array_splice($vars, 3, 0, ['{country}']);

            return $vars;
        });
    }

    private function rewrite(callable $body, callable $variables): void
    {
        if (! DB::getSchemaBuilder()->hasTable('mail_templates')) {
            return;
        }

        $row = DB::table('mail_templates')->where('key', 'inquiry_received')->first();
        if (! $row) {
            return;
        }

        $vars = json_decode((string) $row->variables, true);

        DB::table('mail_templates')->where('key', 'inquiry_received')->update([
            'body' => $body((string) $row->body),
            'variables' => is_array($vars) ? json_encode($variables($vars)) : $row->variables,
            'updated_at' => now(),
        ]);
    }
};
