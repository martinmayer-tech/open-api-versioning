<?php

namespace Tests\Feature;

use App\Users\User;
use App\Users\UserService;
use Tests\TestCase;

final class VersionLoadingTest extends TestCase
{
    private string $v3;

    protected function tearDown(): void
    {
        if (isset($this->v3)) {
            exec('rm -rf '.escapeshellarg($this->v3));
        }
        parent::tearDown();
    }

    // Covers REQ-003 AC-1: a new folder serves its routes with no other edit.
    public function test_new_version_folder_mounts_itself(): void
    {
        $this->v3 = app_path('Versions/V3');
        mkdir($this->v3);
        file_put_contents($this->v3.'/routes.php', <<<'PHP'
            <?php
            use Illuminate\Support\Facades\Route;
            Route::get('ping', fn () => ['version' => 3]);
            PHP);
        $this->refreshApplication();

        $this->getJson('/api/v3/ping')->assertOk()->assertExactJson(['version' => 3]);
    }

    // Covers REQ-003 AC-3: one container swap serves both versions.
    public function test_one_container_swap_replaces_the_service_for_all_versions(): void
    {
        $this->app->instance(UserService::class, new class implements UserService {
            public function find(int $id): ?User
            {
                return new User($id, 'Fake', 'Person');
            }
        });

        $this->getJson('/api/v1/users/1')->assertExactJson(['id' => 1, 'name' => 'Fake Person']);
        $this->getJson('/api/v2/users/1')->assertExactJson(['id' => 1, 'givenName' => 'Fake', 'familyName' => 'Person']);
    }

    // Covers REQ-001 and REQ-002: GET only.
    public function test_other_methods_return_405(): void
    {
        $this->postJson('/api/v1/users/1')->assertStatus(405);
    }
}
