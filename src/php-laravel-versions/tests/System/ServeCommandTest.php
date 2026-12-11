<?php

namespace Tests\System;

use PHPUnit\Framework\TestCase;

// Covers 0000027 REQ-002 AC-3: artisan serve refuses a host that is not loopback.
final class ServeCommandTest extends TestCase
{
    public function test_serve_refuses_any_interface(): void
    {
        $root = dirname(__DIR__, 2);
        $command = ['timeout', '20', PHP_BINARY, $root.'/artisan', 'serve', '--host=0.0.0.0', '--port=0', '--no-reload'];
        $process = proc_open($command, [1 => ['pipe', 'w'], 2 => ['pipe', 'w']], $pipes, $root);
        $output = stream_get_contents($pipes[1]).stream_get_contents($pipes[2]);
        $status = proc_close($process);

        $this->assertSame(2, $status, $output);
        $this->assertStringContainsString('0.0.0.0', $output);
    }
}
