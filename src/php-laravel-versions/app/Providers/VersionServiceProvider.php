<?php

namespace App\Providers;

use Illuminate\Support\Facades\Route;
use Illuminate\Support\ServiceProvider;

/** Loads app/Versions/VN/routes.php under api/vN (ADR-0010). */
final class VersionServiceProvider extends ServiceProvider
{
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
}
