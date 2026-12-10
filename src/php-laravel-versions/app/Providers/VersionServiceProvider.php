<?php

namespace App\Providers;

use App\Versions\Retirement;
use App\Versions\RetiringVersions;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\ServiceProvider;

/** Loads app/Versions/VN/routes.php under api/vN (ADR-0010) and each retirement.php (ADR-0025). */
final class VersionServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singleton(RetiringVersions::class, fn () => new RetiringVersions(self::retirements(app_path('Versions'))));
    }

    public function boot(): void
    {
        foreach (self::discover(app_path('Versions')) as $prefix => $file) {
            Route::prefix($prefix)->group($file);
        }
    }

    /** @return array<string, string> route prefix => routes file, in version order */
    public static function discover(string $dir): array
    {
        $found = [];
        foreach (glob($dir.'/V*/routes.php') ?: [] as $file) {
            if (preg_match('/^V([0-9]+)$/', basename(dirname($file)), $m) === 1) {
                $found['api/v'.$m[1]] = $file;
            }
        }
        uksort($found, 'strnatcmp');

        return $found;
    }

    /** @return array<string, Retirement> path prefix such as /api/v1/ => the Retirement its retirement.php returns */
    public static function retirements(string $dir): array
    {
        $found = [];
        foreach (glob($dir.'/V*/retirement.php') ?: [] as $file) {
            if (preg_match('/^V([0-9]+)$/', basename(dirname($file)), $m) === 1) {
                $retirement = require $file;
                if ($retirement instanceof Retirement) {
                    $found['/api/v'.$m[1].'/'] = $retirement;
                }
            }
        }
        uksort($found, 'strnatcmp');

        return $found;
    }
}
