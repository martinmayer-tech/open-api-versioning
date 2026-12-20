<?php

namespace Tests\Feature;

use Illuminate\Contracts\Http\Kernel;
use Illuminate\Http\Request;
use Illuminate\Testing\TestResponse;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

// Covers 0000039 REQ-003: the app answers only to a loopback Host header.
final class TrustedHostTest extends TestCase
{
    private function withRawHost(?string $host): TestResponse
    {
        $request = Request::create('/api/v1/users/1');
        $request->headers->remove('Host');
        $request->server->remove('HTTP_HOST');
        if ($host !== null) {
            $request->headers->set('Host', $host);
        }

        return TestResponse::fromBaseResponse($this->app->make(Kernel::class)->handle($request));
    }

    // Covers AC-1.
    public function test_foreign_host_gets_400_json_with_nosniff(): void
    {
        $this->getJson('http://evil.example/api/v1/users/1')->assertStatus(400)
            ->assertExactJson(['message' => 'Host not allowed.'])
            ->assertHeader('X-Content-Type-Options', 'nosniff');
    }

    public function test_foreign_host_refusal_under_v1_keeps_the_retirement_headers(): void
    {
        $this->getJson('http://evil.example/api/v1/users/1')->assertStatus(400)
            ->assertHeader('Deprecation')->assertHeader('Sunset');
    }

    public function test_foreign_host_refusal_matches_the_request_protocol(): void
    {
        $this->assertSame('1.1', $this->withRawHost('evil.example')->baseResponse->getProtocolVersion());
    }

    public function test_foreign_host_on_a_malformed_url_gets_400_json(): void
    {
        $this->get('http://evil.example/api/v1/users/%FF')->assertStatus(400)
            ->assertExactJson(['message' => 'Host not allowed.']);
    }

    public function test_missing_host_gets_400(): void
    {
        $this->withRawHost(null)->assertStatus(400)->assertExactJson(['message' => 'Host not allowed.']);
    }

    public function test_empty_host_gets_400(): void
    {
        $this->withRawHost('')->assertStatus(400)->assertExactJson(['message' => 'Host not allowed.']);
    }

    public function test_malformed_host_gets_400_rather_than_500(): void
    {
        $this->withRawHost('evil example')->assertStatus(400)->assertExactJson(['message' => 'Host not allowed.']);
    }

    /** @return array<string, array{string}> */
    public static function loopback(): array
    {
        return [
            'name with port' => ['localhost:8000'],
            'ipv4' => ['127.0.0.1'],
            'ipv6 with port' => ['[::1]:8000'],
            'upper case' => ['LOCALHOST'],
        ];
    }

    // Covers AC-2.
    #[DataProvider('loopback')]
    public function test_loopback_host_gets_the_user(string $host): void
    {
        $this->withRawHost($host)->assertOk()->assertJsonPath('id', 1);
    }

    #[DataProvider('loopback')]
    public function test_loopback_host_in_the_url_gets_the_user(string $host): void
    {
        $this->getJson('http://'.$host.'/api/v1/users/1')->assertOk();
    }
}
