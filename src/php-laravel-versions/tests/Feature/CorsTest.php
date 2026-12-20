<?php

namespace Tests\Feature;

use Tests\TestCase;

// Covers the 0000039 P3 finding S1: no web origin may read the local API cross-origin.
final class CorsTest extends TestCase
{
    private const ORIGIN = 'https://evil.example';

    public function test_cross_origin_get_carries_no_allow_origin(): void
    {
        $this->getJson('/api/v1/users/1', ['Origin' => self::ORIGIN])->assertOk()
            ->assertHeaderMissing('Access-Control-Allow-Origin');
    }

    public function test_preflight_carries_no_cors_allow_headers(): void
    {
        $response = $this->call('OPTIONS', '/api/v2/users/1', server: [
            'HTTP_ORIGIN' => self::ORIGIN,
            'HTTP_ACCESS_CONTROL_REQUEST_METHOD' => 'GET',
        ]);

        $response->assertHeaderMissing('Access-Control-Allow-Origin')
            ->assertHeaderMissing('Access-Control-Allow-Methods');
    }
}
