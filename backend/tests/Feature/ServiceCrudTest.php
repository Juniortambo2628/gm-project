<?php

namespace Tests\Feature;

use App\Models\Service;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ServiceCrudTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->admin = $this->createAdmin();
    }

    public function test_admin_can_create_service(): void
    {
        $payload = [
            'name' => 'New Consulting Service',
            'type' => 'consulting',
            'price' => 75000,
            'currency' => 'GBP',
            'duration' => '8 weeks',
            'features' => ['Case Prep', 'Mock Interviews'],
            'description' => 'Premium consulting prep',
            'is_active' => true,
        ];

        $response = $this->withHeaders($this->jsonHeaders($this->admin))
            ->postJson('/api/cms/services', $payload);

        $response->assertCreated();
        $this->assertDatabaseHas('services', ['name' => 'New Consulting Service']);
    }

    public function test_free_services_are_rejected(): void
    {
        // Every package is paid; the free discovery call was retired.
        $response = $this->withHeaders($this->jsonHeaders($this->admin))
            ->postJson('/api/cms/services', [
                'name' => 'Discovery Call',
                'type' => 'consulting',
                'price' => 0,
                'currency' => 'GBP',
                'duration' => '30 Min',
                'features' => [],
                'description' => 'Free call',
                'is_active' => true,
            ]);

        $response->assertStatus(422)->assertJsonValidationErrors('price');
    }

    public function test_admin_can_update_service(): void
    {
        $service = Service::factory()->create(['name' => 'Old Name']);

        $response = $this->withHeaders($this->jsonHeaders($this->admin))
            ->putJson("/api/cms/services/{$service->id}", [
                'name' => 'Updated Name',
                'type' => $service->type,
                'duration' => $service->duration,
                'price' => $service->price,
                'currency' => $service->currency,
            ]);

        $response->assertOk();
        $this->assertDatabaseHas('services', ['id' => $service->id, 'name' => 'Updated Name']);
    }

    public function test_admin_can_delete_service(): void
    {
        $service = Service::factory()->create();

        $response = $this->withHeaders($this->jsonHeaders($this->admin))
            ->deleteJson("/api/cms/services/{$service->id}");

        $response->assertOk();
        $this->assertDatabaseMissing('services', ['id' => $service->id]);
    }

    public function test_participant_cannot_create_service(): void
    {
        $user = $this->createParticipant();

        $response = $this->withHeaders($this->jsonHeaders($user))
            ->postJson('/api/cms/services', [
                'name' => 'Unauthorized Service',
                'type' => 'mba',
                'price' => 10000,
                'currency' => 'GBP',
            ]);

        $response->assertForbidden();
    }

    public function test_service_validation_requires_name_and_type(): void
    {
        $response = $this->withHeaders($this->jsonHeaders($this->admin))
            ->postJson('/api/cms/services', []);

        $response->assertUnprocessable();
        $response->assertJsonValidationErrors(['name', 'type']);
    }

    public function test_admin_can_set_compare_at_price(): void
    {
        $response = $this->withHeaders($this->jsonHeaders($this->admin))
            ->postJson('/api/cms/services', [
                'name' => 'Discounted Package',
                'type' => 'mba',
                'price' => 17,
                'compare_at_price' => 150,
                'currency' => 'GBP',
                'duration' => '60 Min',
                'features' => [],
                'is_active' => true,
            ]);

        $response->assertCreated();
        $this->assertEquals(150, (float) $response->json('data.compare_at_price'));
        $this->assertDatabaseHas('services', ['name' => 'Discounted Package', 'compare_at_price' => 150]);
    }

    public function test_compare_at_price_is_optional(): void
    {
        $response = $this->withHeaders($this->jsonHeaders($this->admin))
            ->postJson('/api/cms/services', [
                'name' => 'Full Price Package',
                'type' => 'consulting',
                'price' => 19,
                'compare_at_price' => null,
                'currency' => 'GBP',
                'duration' => '60 Min',
                'features' => [],
                'is_active' => true,
            ]);

        $response->assertCreated();
        $this->assertDatabaseHas('services', ['name' => 'Full Price Package', 'compare_at_price' => null]);
    }

    public function test_compare_at_price_must_exceed_price(): void
    {
        $service = Service::factory()->create(['price' => 100]);

        $response = $this->withHeaders($this->jsonHeaders($this->admin))
            ->putJson("/api/cms/services/{$service->id}", [
                'name' => $service->name,
                'type' => $service->type,
                'price' => 100,
                'compare_at_price' => 80,
                'currency' => 'GBP',
                'duration' => '60 Min',
            ]);

        $response->assertStatus(422)->assertJsonValidationErrors('compare_at_price');
    }
}
