<?php

namespace Tests\Feature;

use Tests\TestCase;

final class V1Test extends TestCase
{
    // Covers REQ-001 AC-1.
    public function test_known_user_in_v1_shape(): void
    {
        $this->getJson('/api/v1/users/1')->assertOk()->assertExactJson(['id' => 1, 'name' => 'Ada Lovelace']);
    }

    // Covers REQ-001 AC-2.
    public function test_unknown_user_returns_error_body(): void
    {
        $this->getJson('/api/v1/users/999')->assertNotFound()
            ->assertExactJson(['error' => ['code' => 'USER_NOT_FOUND', 'message' => 'No user has id 999.']]);
    }

    // Covers REQ-001 AC-3.
    public function test_non_integer_id_rejected(): void
    {
        $this->getJson('/api/v1/users/abc')->assertStatus(400)
            ->assertJsonPath('error.code', 'INVALID_ID');
    }
}
