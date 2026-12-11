<?php

use App\Http\AddRetirementHeaders;
use App\Console\ServeCommand;
use App\Http\SecurityHeaders;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Middleware;

// configure() also loads bootstrap/providers.php. The app has no config/ folder.
return Application::configure(basePath: dirname(__DIR__))
    ->withRouting()
    ->withMiddleware(function (Middleware $middleware): void {
        // Outermost, so the framework's own early 400s also carry nosniff (ADR-0033).
        $middleware->prepend(SecurityHeaders::class);
        $middleware->append(AddRetirementHeaders::class);
    })
    // The app serve command replaces the framework one and refuses a host that is not loopback (ADR-0033).
    ->withCommands([ServeCommand::class])
    ->withExceptions()
    ->create();
