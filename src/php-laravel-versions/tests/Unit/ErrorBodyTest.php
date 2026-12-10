<?php

namespace Tests\Unit;

use App\Users\InvalidUserId;
use App\Users\UserNotFound;
use Illuminate\Contracts\Debug\ShouldntReport;
use PHPUnit\Framework\TestCase;

// Covers REQ-001 AC-2, AC-3 and REQ-002 AC-2, AC-3: the shared error bodies.
final class ErrorBodyTest extends TestCase
{
    public function test_user_not_found_renders_404_body(): void
    {
        $response = (new UserNotFound(999))->render();
        $this->assertSame(404, $response->getStatusCode());
        $this->assertSame(
            ['error' => ['code' => 'USER_NOT_FOUND', 'message' => 'No user has id 999.']],
            $response->getData(true),
        );
    }

    public function test_invalid_id_renders_400_body(): void
    {
        $response = (new InvalidUserId('abc'))->render();
        $this->assertSame(400, $response->getStatusCode());
        $this->assertSame(
            ['error' => ['code' => 'INVALID_ID', 'message' => 'The id "abc" is not an integer.']],
            $response->getData(true),
        );
    }

    public function test_client_errors_skip_the_log(): void
    {
        $this->assertInstanceOf(ShouldntReport::class, new UserNotFound(1));
        $this->assertInstanceOf(ShouldntReport::class, new InvalidUserId('x'));
    }
}
