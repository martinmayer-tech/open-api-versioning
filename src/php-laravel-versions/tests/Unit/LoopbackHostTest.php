<?php

namespace Tests\Unit;

use App\Console\LoopbackHost;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

// Covers 0000027 REQ-002 AC-1 and AC-2: the host check behind artisan serve.
final class LoopbackHostTest extends TestCase
{
    /** @return array<string, array{string}> */
    public static function loopback(): array
    {
        return ['ipv4' => ['127.0.0.1'], 'ipv4 range' => ['127.0.0.5'], 'name' => ['localhost'], 'ipv6' => ['::1'], 'ipv6 brackets' => ['[::1]']];
    }

    /** @return array<string, array{string}> */
    public static function other(): array
    {
        return ['any ipv4' => ['0.0.0.0'], 'any ipv6' => ['::'], 'lan' => ['192.168.1.10'], 'name' => ['example.com'], 'empty' => ['']];
    }

    #[DataProvider('loopback')]
    public function test_allows_loopback(string $host): void
    {
        $this->assertTrue(LoopbackHost::allows($host));
    }

    #[DataProvider('other')]
    public function test_refuses_other_hosts(string $host): void
    {
        $this->assertFalse(LoopbackHost::allows($host));
    }
}
