<?php

namespace Tests\Unit;

use App\Users\InvalidUserId;
use App\Users\UserId;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

// Covers REQ-001 AC-3 and REQ-002 AC-3: the id parser behind both versions.
final class UserIdTest extends TestCase
{
    public function test_parses_digits(): void
    {
        $this->assertSame(1, UserId::parse('1'));
        $this->assertSame(7, UserId::parse('007'));
    }

    /** @return array<string, array{string}> */
    public static function badIds(): array
    {
        return ['letters' => ['abc'], 'decimal' => ['1.5'], 'sign' => ['-1'], 'empty' => [''], 'too long' => [str_repeat('9', 19)]];
    }

    #[DataProvider('badIds')]
    public function test_rejects_non_digit_ids(string $raw): void
    {
        $this->expectException(InvalidUserId::class);
        UserId::parse($raw);
    }
}
