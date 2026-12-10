<?php

namespace App\Providers;

use App\Users\SeedUserService;
use App\Users\UserService;
use Illuminate\Support\ServiceProvider;

final class AppServiceProvider extends ServiceProvider
{
    /** One UserService serves every version, so one swap replaces it everywhere. */
    public function register(): void
    {
        $this->app->singleton(UserService::class, SeedUserService::class);
    }
}
