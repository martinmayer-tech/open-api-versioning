<?php

namespace Tests\Unit;

use App\Users\SeedUserService;
use App\Users\User;
use PHPUnit\Framework\TestCase;

// Covers REQ-001 and REQ-002: the seed both versions read.
final class SeedUserServiceTest extends TestCase
{
    public function test_holds_two_seed_users(): void
    {
        $service = new SeedUserService();
        $this->assertEquals(new User(1, 'Ada', 'Lovelace'), $service->find(1));
        $this->assertEquals(new User(2, 'Alan', 'Turing'), $service->find(2));
        $this->assertNull($service->find(999));
    }
}
