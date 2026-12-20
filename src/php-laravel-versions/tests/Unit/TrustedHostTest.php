<?php

namespace Tests\Unit;

use App\Http\TrustedHost;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

// Covers 0000039 REQ-003: the pure Host header check.
final class TrustedHostTest extends TestCase
{
    /** @return array<string, array{string}> */
    public static function allowed(): array
    {
        return [
            'name' => ['localhost'],
            'name with port' => ['localhost:8000'],
            'upper case' => ['LOCALHOST'],
            'ipv4' => ['127.0.0.1'],
            'ipv4 with port' => ['127.0.0.1:8000'],
            'ipv6' => ['[::1]'],
            'ipv6 with port' => ['[::1]:8000'],
            'lowest port' => ['localhost:1'],
            'highest port' => ['localhost:65535'],
        ];
    }

    /** @return array<string, array{?string}> */
    public static function refused(): array
    {
        return [
            'missing' => [null],
            'empty' => [''],
            'foreign' => ['evil.example'],
            'foreign with port' => ['evil.example:8000'],
            'loopback suffix' => ['localhost.evil.example'],
            'loopback prefix' => ['evil-localhost'],
            'other loopback ipv4' => ['127.0.0.2'],
            'bare ipv6' => ['::1'],
            'any address' => ['0.0.0.0'],
            'empty port' => ['localhost:'],
            'spaces' => [' localhost '],
            'two ports' => ['localhost:80:80'],
            'port zero' => ['localhost:0'],
            'port above range' => ['localhost:65536'],
            'overlong port' => ['localhost:99999999999'],
            'leading zero port' => ['localhost:08000'],
            'trailing newline' => ["localhost:8000\n"],
        ];
    }

    #[DataProvider('allowed')]
    public function test_allows_loopback_hosts(string $host): void
    {
        $this->assertTrue(TrustedHost::allows($host));
    }

    #[DataProvider('refused')]
    public function test_refuses_other_hosts(?string $host): void
    {
        $this->assertFalse(TrustedHost::allows($host));
    }
}
