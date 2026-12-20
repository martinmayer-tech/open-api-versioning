<?php

namespace Tests\Feature;

use App\Providers\VersionServiceProvider;
use App\Versions\Retirement;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

// Covers 0000013 REQ-001 and REQ-002: the retirement headers and their convention.
final class RetirementTest extends TestCase
{
    private const DEPRECATION = '@1796083200';

    private const SUNSET = 'Wed, 30 Jun 2027 23:59:59 GMT';

    /** @var list<string> */
    private array $made = [];

    protected function tearDown(): void
    {
        foreach ($this->made as $dir) {
            exec('rm -rf '.escapeshellarg($dir));
        }
        parent::tearDown();
    }

    private function version(string $name, string $retirement): void
    {
        $dir = app_path('Versions/'.$name);
        mkdir($dir);
        $this->made[] = $dir;
        $number = substr($name, 1);
        file_put_contents($dir.'/routes.php', <<<PHP
            <?php
            use Illuminate\Support\Facades\Route;
            Route::get('ping', fn () => ['version' => {$number}]);
            PHP);
        file_put_contents($dir.'/retirement.php', "<?php\n".$retirement."\n");
    }

    /** @return array<string, array{string, string, int}> */
    public static function v1Responses(): array
    {
        return [
            'known user' => ['GET', '/api/v1/users/1', 200],
            'unknown user' => ['GET', '/api/v1/users/999', 404],
            'non-integer id' => ['GET', '/api/v1/users/abc', 400],
            'wrong method' => ['POST', '/api/v1/users/1', 405],
            'unknown route' => ['GET', '/api/v1/nothing', 404],
        ];
    }

    #[DataProvider('v1Responses')]
    public function test_v1_responses_carry_both_headers(string $method, string $path, int $status): void
    {
        $this->json($method, $path)->assertStatus($status)
            ->assertHeader('Deprecation', self::DEPRECATION)
            ->assertHeader('Sunset', self::SUNSET);
    }

    // Covers 0000039 REQ-002 AC-1: the framework's malformed-URL 400 keeps both headers.
    public function test_malformed_v1_url_carries_both_headers(): void
    {
        $this->get('/api/v1/users/%FF')->assertStatus(400)
            ->assertHeader('Deprecation', self::DEPRECATION)
            ->assertHeader('Sunset', self::SUNSET);
    }

    // Covers 0000039 REQ-002 AC-2.
    public function test_malformed_v2_url_carries_no_sunset(): void
    {
        $this->get('/api/v2/users/%FF')->assertStatus(400)->assertHeaderMissing('Sunset');
    }

    public function test_other_versions_and_near_prefixes_carry_no_header(): void
    {
        foreach (['/api/v2/users/1', '/api/v2/users/999', '/api/v9/users/1', '/api/v10/users/1', '/api/v1x/users/1', '/api/v1'] as $path) {
            $this->getJson($path)->assertHeaderMissing('Deprecation')->assertHeaderMissing('Sunset');
        }
    }

    public function test_a_version_with_retirement_php_gets_its_headers(): void
    {
        $this->version('V3', <<<'PHP'
            return new App\Versions\Retirement(
                new DateTimeImmutable('2030-01-01T00:00:00Z'),
                new DateTimeImmutable('2031-01-01T00:00:00Z'),
            );
            PHP);
        $this->refreshApplication();

        $this->getJson('/api/v3/ping')->assertOk()->assertExactJson(['version' => 3])
            ->assertHeader('Deprecation', '@1893456000')
            ->assertHeader('Sunset', 'Wed, 01 Jan 2031 00:00:00 GMT');
        $this->getJson('/api/v1/users/1')->assertHeader('Deprecation', self::DEPRECATION);
    }

    public function test_a_retirement_php_that_returns_no_retirement_is_ignored(): void
    {
        $this->version('V4', "return ['Deprecation' => 'x'];");
        $this->refreshApplication();

        $this->getJson('/api/v4/ping')->assertOk()->assertHeaderMissing('Deprecation');
        $this->assertSame(['/api/v1/'], array_keys(VersionServiceProvider::retirements(app_path('Versions'))));
    }

    public function test_the_real_versions_declare_only_v1(): void
    {
        $found = VersionServiceProvider::retirements(app_path('Versions'));
        $this->assertSame(['/api/v1/'], array_keys($found));
        $this->assertInstanceOf(Retirement::class, $found['/api/v1/']);
    }
}
