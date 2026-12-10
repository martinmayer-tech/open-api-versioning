<?php

namespace Tests\Unit;

use App\Providers\VersionServiceProvider;
use PHPUnit\Framework\TestCase;

// Covers REQ-003 AC-1: the folder rule behind version route loading.
final class VersionDiscoveryTest extends TestCase
{
    private string $dir;

    protected function setUp(): void
    {
        $this->dir = sys_get_temp_dir().'/versions-'.bin2hex(random_bytes(4));
        foreach (['V1', 'V2', 'V10', 'Vx', 'v3', 'Shared', 'V4'] as $name) {
            mkdir($this->dir.'/'.$name, 0777, true);
        }
        foreach (['V1', 'V2', 'V10', 'Vx', 'v3', 'Shared'] as $name) {
            touch($this->dir.'/'.$name.'/routes.php');
        }
    }

    protected function tearDown(): void
    {
        exec('rm -rf '.escapeshellarg($this->dir));
    }

    public function test_finds_each_vn_folder_with_a_routes_file(): void
    {
        $this->assertSame(
            ['api/v1' => $this->dir.'/V1/routes.php', 'api/v2' => $this->dir.'/V2/routes.php', 'api/v10' => $this->dir.'/V10/routes.php'],
            VersionServiceProvider::discover($this->dir),
        );
    }

    public function test_missing_folder_yields_no_versions(): void
    {
        $this->assertSame([], VersionServiceProvider::discover($this->dir.'/absent'));
    }
}
