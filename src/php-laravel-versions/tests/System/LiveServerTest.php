<?php

namespace Tests\System;

use PHPUnit\Framework\TestCase;

// Runs the contract against the PHP built-in server over TCP.
final class LiveServerTest extends TestCase
{
    /** @var resource|null */
    private static $process = null;

    private static string $base;

    public static function setUpBeforeClass(): void
    {
        $socket = stream_socket_server('tcp://127.0.0.1:0');
        $port = (int) substr(strrchr(stream_socket_get_name($socket, false), ':'), 1);
        fclose($socket);
        self::$base = "http://127.0.0.1:{$port}";
        $root = dirname(__DIR__, 2);
        $command = [PHP_BINARY, '-d', 'opcache.enable_cli=1', '-S', "127.0.0.1:{$port}", '-t', $root.'/public', $root.'/public/index.php'];
        self::$process = proc_open($command, [1 => ['file', '/dev/null', 'w'], 2 => ['file', '/dev/null', 'w']], $pipes);
        for ($i = 0; $i < 100; $i++) {
            if (@fsockopen('127.0.0.1', $port) !== false) {
                return;
            }
            usleep(50_000);
        }
        self::fail('The built-in server did not start.');
    }

    public static function tearDownAfterClass(): void
    {
        if (is_resource(self::$process)) {
            proc_terminate(self::$process);
            proc_close(self::$process);
        }
    }

    /** @return array{int, string} */
    private function fetch(string $path): array
    {
        $context = stream_context_create(['http' => ['ignore_errors' => true, 'header' => "Accept: application/json\r\n"]]);
        $body = file_get_contents(self::$base.$path, false, $context);
        preg_match('/^HTTP\/\S+ (\d{3})/', $http_response_header[0], $m);

        return [(int) $m[1], (string) $body];
    }

    // Covers REQ-001 AC-1 to AC-3, REQ-002 AC-1 to AC-3, and REQ-003 AC-2.
    public function test_contract_over_tcp(): void
    {
        $cases = [
            ['/api/v1/users/1', 200, '{"id":1,"name":"Ada Lovelace"}'],
            ['/api/v1/users/2', 200, '{"id":2,"name":"Alan Turing"}'],
            ['/api/v2/users/1', 200, '{"id":1,"givenName":"Ada","familyName":"Lovelace"}'],
            ['/api/v2/users/2', 200, '{"id":2,"givenName":"Alan","familyName":"Turing"}'],
            ['/api/v1/users/999', 404, '{"error":{"code":"USER_NOT_FOUND","message":"No user has id 999."}}'],
            ['/api/v2/users/999', 404, '{"error":{"code":"USER_NOT_FOUND","message":"No user has id 999."}}'],
            ['/api/v1/users/abc', 400, '{"error":{"code":"INVALID_ID","message":"The id \"abc\" is not an integer."}}'],
            ['/api/v2/users/abc', 400, '{"error":{"code":"INVALID_ID","message":"The id \"abc\" is not an integer."}}'],
        ];
        foreach ($cases as [$path, $status, $body]) {
            [$gotStatus, $gotBody] = $this->fetch($path);
            $this->assertSame([$status, $body], [$gotStatus, $gotBody], $path);
        }
        $this->assertSame(404, $this->fetch('/api/v9/users/1')[0]);
    }

    // Covers NFR-001: p95 under 50 ms over 100 sequential requests.
    public function test_latency_p95(): void
    {
        $this->fetch('/api/v1/users/1');
        $durations = [];
        for ($i = 0; $i < 100; $i++) {
            $started = hrtime(true);
            $this->assertSame(200, $this->fetch($i % 2 === 0 ? '/api/v1/users/1' : '/api/v2/users/2')[0]);
            $durations[] = (hrtime(true) - $started) / 1e6;
        }
        sort($durations);
        fwrite(STDERR, sprintf("p95 = %.2f ms\n", $durations[94]));
        $this->assertLessThan(50.0, $durations[94]);
    }

    // Covers 0000013 REQ-001 over TCP: v1 carries both headers, v2 carries neither.
    public function test_retirement_headers_over_tcp(): void
    {
        $context = stream_context_create(['http' => ['ignore_errors' => true, 'header' => "Accept: application/json\r\n"]]);
        file_get_contents(self::$base.'/api/v1/users/999', false, $context);
        $this->assertContains('Deprecation: @1796083200', $http_response_header);
        $this->assertContains('Sunset: Wed, 30 Jun 2027 23:59:59 GMT', $http_response_header);
        file_get_contents(self::$base.'/api/v2/users/1', false, $context);
        $this->assertSame([], preg_grep('/^(Deprecation|Sunset):/i', $http_response_header));
    }
}
