<?php

namespace Tests\Feature;

use App\Models\BlogPost;
use App\Models\User;
use App\Services\LinkPreviewService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ExternalArticleTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;

    private const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

    protected function setUp(): void
    {
        parent::setUp();
        $this->admin = $this->createAdmin();
        Storage::fake('public');

        // No real DNS in tests: "internal.test" resolves privately, everything else publicly.
        $this->app->bind(LinkPreviewService::class, fn () => new class extends LinkPreviewService
        {
            protected function resolveHost(string $host): array
            {
                return $host === 'internal.test' ? ['10.0.0.5'] : ['93.184.216.34'];
            }
        });
    }

    private function preview(string $url)
    {
        return $this->withHeaders($this->jsonHeaders($this->admin))
            ->postJson('/api/cms/blog/link-preview', ['url' => $url]);
    }

    public function test_admin_can_create_post_without_slug(): void
    {
        $response = $this->withHeaders($this->jsonHeaders($this->admin))
            ->postJson('/api/cms/blog', [
                'title' => 'Why I Chose Oxford',
                'excerpt' => 'A short excerpt.',
                'content' => 'Body',
                'status' => 'draft',
            ]);

        $response->assertCreated();
        $this->assertDatabaseHas('blog_posts', ['slug' => 'why-i-chose-oxford', 'type' => 'original']);
    }

    public function test_generated_slugs_are_unique(): void
    {
        BlogPost::factory()->create(['slug' => 'same-title']);

        $post = BlogPost::create(['title' => 'Same Title', 'excerpt' => 'x', 'content' => 'y', 'status' => 'draft']);

        $this->assertSame('same-title-2', $post->slug);
    }

    public function test_admin_can_create_external_article_without_content(): void
    {
        $response = $this->withHeaders($this->jsonHeaders($this->admin))
            ->postJson('/api/cms/blog', [
                'title' => 'The future of African consulting',
                'type' => 'external',
                'external_url' => 'https://example.com/insights/africa',
                'source_name' => 'Example Consulting',
                'excerpt' => 'Consulting in Africa is changing. Here is how.',
                'status' => 'published',
            ]);

        $response->assertCreated()
            ->assertJsonPath('data.type', 'external')
            ->assertJsonPath('data.external_url', 'https://example.com/insights/africa');
    }

    public function test_external_article_requires_a_link(): void
    {
        $this->withHeaders($this->jsonHeaders($this->admin))
            ->postJson('/api/cms/blog', [
                'title' => 'No link',
                'type' => 'external',
                'excerpt' => 'x',
                'status' => 'draft',
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors('external_url');
    }

    public function test_original_article_still_requires_content(): void
    {
        $this->withHeaders($this->jsonHeaders($this->admin))
            ->postJson('/api/cms/blog', [
                'title' => 'No body',
                'excerpt' => 'x',
                'status' => 'draft',
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors('content');
    }

    public function test_public_blog_lists_external_articles_with_source(): void
    {
        BlogPost::factory()->create([
            'type' => 'external',
            'external_url' => 'https://example.com/a',
            'source_name' => 'Example',
            'content' => null,
        ]);

        $this->getJson('/api/blog')
            ->assertOk()
            ->assertJsonPath('data.0.type', 'external')
            ->assertJsonPath('data.0.source_name', 'Example');
    }

    public function test_link_preview_reads_open_graph_tags_and_stores_images(): void
    {
        $html = <<<'HTML'
        <html><head>
          <title>Fallback title</title>
          <meta property="og:title" content="Case Interviews &amp; You">
          <meta property="og:description" content="Case interviews test structure. They also test calm. And a third sentence that should be cut.">
          <meta property="og:site_name" content="Example Consulting">
          <meta property="og:image" content="/images/cover.png">
          <link rel="apple-touch-icon" href="https://cdn.example.com/logo.png">
        </head><body></body></html>
        HTML;

        Http::fake([
            'example.com/article' => Http::response($html, 200, ['Content-Type' => 'text/html; charset=utf-8']),
            'example.com/images/cover.png' => Http::response(base64_decode(self::PNG), 200, ['Content-Type' => 'image/png']),
            'cdn.example.com/logo.png' => Http::response(base64_decode(self::PNG), 200, ['Content-Type' => 'image/png']),
        ]);

        $response = $this->preview('https://example.com/article')->assertOk();

        $response->assertJsonPath('data.title', 'Case Interviews & You')
            ->assertJsonPath('data.excerpt', 'Case interviews test structure. They also test calm.')
            ->assertJsonPath('data.source_name', 'Example Consulting')
            ->assertJsonPath('data.external_url', 'https://example.com/article');

        $this->assertStringContainsString('/storage/cms/external/', $response->json('data.image_path'));
        $this->assertStringContainsString('/storage/cms/external/', $response->json('data.source_logo_path'));
        $this->assertCount(2, Storage::disk('public')->files('cms/external'));
    }

    public function test_link_preview_falls_back_to_page_text_and_host(): void
    {
        Http::fake([
            'www.example.org/post' => Http::response(
                '<html><head><title>Plain page</title></head><body><p>This paragraph is long enough to be used as a description. It has two sentences.</p></body></html>',
                200,
                ['Content-Type' => 'text/html'],
            ),
            '*' => Http::response('', 404),
        ]);

        $this->preview('https://www.example.org/post')
            ->assertOk()
            ->assertJsonPath('data.title', 'Plain page')
            ->assertJsonPath('data.source_name', 'example.org')
            ->assertJsonPath('data.image_path', null)
            ->assertJsonPath('data.source_logo_path', null);
    }

    public function test_link_preview_rejects_private_addresses(): void
    {
        Http::fake();

        $this->preview('http://internal.test/admin')->assertStatus(422);
        $this->preview('http://127.0.0.1/')->assertStatus(422);
        $this->preview('http://169.254.169.254/latest/meta-data')->assertStatus(422);
        $this->preview('http://[::1]/')->assertStatus(422);
        $this->preview('https://example.com:8443/')->assertStatus(422);

        Http::assertNothingSent();
    }

    public function test_link_preview_checks_every_redirect(): void
    {
        Http::fake([
            'example.com/go' => Http::response('', 302, ['Location' => 'http://internal.test/secret']),
        ]);

        $this->preview('https://example.com/go')->assertStatus(422);

        Http::assertSentCount(1);
    }

    public function test_link_preview_rejects_non_html(): void
    {
        Http::fake([
            'example.com/file.pdf' => Http::response('%PDF', 200, ['Content-Type' => 'application/pdf']),
        ]);

        $this->preview('https://example.com/file.pdf')->assertStatus(422);
    }

    public function test_link_preview_requires_admin(): void
    {
        $user = User::factory()->create(['role' => 'user']);

        $this->withHeaders($this->jsonHeaders($user))
            ->postJson('/api/cms/blog/link-preview', ['url' => 'https://example.com'])
            ->assertForbidden();
    }
}
