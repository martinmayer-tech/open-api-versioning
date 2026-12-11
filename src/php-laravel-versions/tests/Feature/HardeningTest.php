<?php

namespace Tests\Feature;

use Tests\TestCase;

// Covers 0000027 REQ-001: nosniff, no X-Powered-By, the echo cap, and the strict id pattern.
final class HardeningTest extends TestCase
{
    // Covers 0000027 REQ-001 AC-1.
    public function test_every_response_carries_nosniff(): void
    {
        foreach (['/api/v1/users/1' => 200, '/api/v2/users/abc' => 400, '/api/v1/users/999' => 404, '/nowhere' => 404] as $path => $status) {
            $response = $this->getJson($path)->assertStatus($status);
            $this->assertSame('nosniff', $response->headers->get('X-Content-Type-Options'), $path);
            $this->assertFalse($response->headers->has('X-Powered-By'), $path);
        }
    }

    // Covers 0000027 REQ-001 AC-1: the framework's own malformed-URL 400 runs before the routes.
    public function test_malformed_url_carries_nosniff(): void
    {
        $response = $this->get('/api/v1/users/%FF')->assertStatus(400);
        $this->assertSame('nosniff', $response->headers->get('X-Content-Type-Options'));
    }

    // Covers 0000027 REQ-001 AC-2.
    public function test_long_id_echo_is_capped(): void
    {
        $id = str_repeat('a', 200);
        $this->getJson('/api/v1/users/'.$id)->assertStatus(400)
            ->assertJsonPath('error.message', 'The id "'.str_repeat('a', 64).'..." is not an integer.');
        $this->getJson('/api/v1/users/abc')->assertStatus(400)
            ->assertExactJson(['error' => ['code' => 'INVALID_ID', 'message' => 'The id "abc" is not an integer.']]);
    }

    // Covers 0000027 REQ-001 AC-2: the cap never splits a character.
    public function test_echo_cap_keeps_whole_characters(): void
    {
        $id = str_repeat('a', 63).str_repeat('é', 10);
        $this->getJson('/api/v1/users/'.rawurlencode($id))->assertStatus(400)
            ->assertJsonPath('error.message', 'The id "'.str_repeat('a', 63).'..." is not an integer.');
    }

    // Covers 0000027 REQ-001 AC-3.
    public function test_trailing_newline_is_not_an_alias(): void
    {
        $this->getJson('/api/v1/users/1%0A')->assertStatus(400)->assertJsonPath('error.code', 'INVALID_ID');
    }
}
