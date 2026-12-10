<?php

use Illuminate\Foundation\Application;

// configure() also loads bootstrap/providers.php. The app has no config/ folder.
return Application::configure(basePath: dirname(__DIR__))
    ->withRouting()
    ->withMiddleware()
    ->withExceptions()
    ->create();
