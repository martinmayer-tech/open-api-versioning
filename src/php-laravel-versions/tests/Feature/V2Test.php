<?php

namespace Tests\Feature;

use Tests\TestCase;

final class V2Test extends TestCase
{
    // Covers REQ-002 AC-1.
    public function test_known_user_in_v2_shape(): void
    {
        $this->getJson('/api/v2/users/1')->assertOk()->assertExactJson(['id' => 1, 'givenName' => 'Ada', 'familyName' => 'Lovelace']);
    }

    // Covers REQ-002 AC-2.
    public function test_unknown_user_returns_error_body(): void
    {
        $this->getJson('/api/v2/users/999')->assertNotFound()
            ->assertExactJson(['error' => ['code' => 'USER_NOT_FOUND', 'message' => 'No user has id 999.']]);
    }

    // Covers REQ-002 AC-3.
    public function test_non_integer_id_rejected(): void
    {
        $this->getJson('/api/v2/users/abc')->assertStatus(400)
            ->assertJsonPath('error.code', 'INVALID_ID');
    }
}
