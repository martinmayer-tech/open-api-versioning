<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Route;
use Tests\TestCase;

// Covers security finding S-001: the app serves no storage files.
final class StorageRoutesTest extends TestCase
{
    public function test_no_storage_route_exists(): void
    {
        $uris = array_map(fn ($route) => $route->uri(), Route::getRoutes()->getRoutes());
        $this->assertSame([], array_values(array_filter($uris, fn ($uri) => str_starts_with($uri, 'storage'))));
    }

    public function test_storage_put_returns_404(): void
    {
        $this->put('/storage/probe.txt', ['x' => 1])->assertNotFound();
    }
}
