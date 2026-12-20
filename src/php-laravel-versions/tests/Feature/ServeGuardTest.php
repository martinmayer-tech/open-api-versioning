<?php

namespace Tests\Feature;

use App\Console\ServeCommand;
use Tests\TestCase;

// Covers 0000039 REQ-004 AC-1: the serve guard runs in process, so PCOV sees both branches.
final class ServeGuardTest extends TestCase
{
    public function test_refuses_every_interface(): void
    {
        foreach (['0.0.0.0', '[::]', '192.168.1.10'] as $host) {
            $this->artisan('serve', ['--host' => $host, '--no-reload' => true])
                ->expectsOutputToContain("Refusing to serve on {$host}")
                ->assertExitCode(2);
        }
    }

    // A bare IPv6 host parses to an empty host, which the guard refuses too.
    public function test_refuses_a_bare_ipv6_host(): void
    {
        $this->artisan('serve', ['--host' => '::', '--no-reload' => true])
            ->expectsOutputToContain('Refusing to serve on .')
            ->assertExitCode(2);
    }

    public function test_loopback_host_reaches_the_server(): void
    {
        $hosts = [];
        $server = function (ServeCommand $command) use (&$hosts) {
            $hosts[] = $command->option('host');

            return 0;
        };
        $this->app->bind(ServeCommand::class, fn () => new ServeCommand($server));

        foreach (['127.0.0.1', 'localhost', '[::1]'] as $host) {
            $this->artisan('serve', ['--host' => $host, '--no-reload' => true])->assertExitCode(0);
        }

        $this->assertSame(['127.0.0.1', 'localhost', '[::1]'], $hosts);
    }
}
