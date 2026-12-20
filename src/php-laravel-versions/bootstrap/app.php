<?php

use App\Http\AddRetirementHeaders;
use App\Console\ServeCommand;
use App\Http\SecurityHeaders;
use App\Http\TrustedHost;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Middleware;

// configure() also loads bootstrap/providers.php. The app has no config/ folder.
return Application::configure(basePath: dirname(__DIR__))
    ->withRouting()
    ->withMiddleware(function (Middleware $middleware): void {
        // SecurityHeaders is outermost, so every early 400 carries nosniff (ADR-0033).
        // TrustedHost refuses a foreign host before any other work (ADR-0039).
        // AddRetirementHeaders wraps the framework's malformed-URL 400 too (ADR-0039).
        $middleware->prepend([SecurityHeaders::class, TrustedHost::class, AddRetirementHeaders::class]);
    })
    // The app serve command replaces the framework one and refuses a host that is not loopback (ADR-0033).
    ->withCommands([ServeCommand::class])
    ->withExceptions()
    ->create();
