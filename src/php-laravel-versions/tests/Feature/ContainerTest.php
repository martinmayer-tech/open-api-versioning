<?php

namespace Tests\Feature;

use App\Users\SeedUserService;
use App\Users\UserService;
use Tests\TestCase;

// Covers REQ-003: the container binding and the unknown-version 404.
final class ContainerTest extends TestCase
{
    public function test_binds_one_seed_service(): void
    {
        $first = $this->app->make(UserService::class);
        $this->assertInstanceOf(SeedUserService::class, $first);
        $this->assertSame($first, $this->app->make(UserService::class));
    }

    // Covers REQ-003 AC-2.
    public function test_unknown_version_returns_404(): void
    {
        $this->getJson('/api/v9/users/1')->assertNotFound();
    }
}
