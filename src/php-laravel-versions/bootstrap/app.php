<?php

use App\Http\AddRetirementHeaders;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Middleware;

// configure() also loads bootstrap/providers.php. The app has no config/ folder.
return Application::configure(basePath: dirname(__DIR__))
    ->withRouting()
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->append(AddRetirementHeaders::class);
    })
    ->withExceptions()
    ->create();
