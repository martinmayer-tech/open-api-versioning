<?php

use App\Http\AddRetirementHeaders;
use App\Console\ServeCommand;
use App\Http\SecurityHeaders;
use App\Http\TrustedHost;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\HandleCors;

// configure() also loads bootstrap/providers.php. The app has no config/ folder.
return Application::configure(basePath: dirname(__DIR__))
    ->withRouting()
    ->withMiddleware(function (Middleware $middleware): void {
        // SecurityHeaders is outermost, so every early 400 carries nosniff (ADR-0033).
        // AddRetirementHeaders wraps the host refusal and the malformed-URL 400 too (ADR-0039).
        // TrustedHost refuses a foreign host before any other work (ADR-0039).
        $middleware->prepend([SecurityHeaders::class, AddRetirementHeaders::class, TrustedHost::class]);
        // The framework CORS defaults allow every origin, so any web page could read the local API.
        // Removing HandleCors sends no CORS headers at all and needs no config folder.
        $middleware->remove(HandleCors::class);
    })
    // The app serve command replaces the framework one and refuses a host that is not loopback (ADR-0033).
    ->withCommands([ServeCommand::class])
    ->withExceptions()
    ->create();
