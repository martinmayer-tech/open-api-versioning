<?php

namespace App\Http;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Sets nosniff and drops X-Powered-By on every response (ADR-0029).
 * It runs as global middleware, so the router's own 404 and 405 responses carry it too.
 */
final class SecurityHeaders
{
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);
        $response->headers->set('X-Content-Type-Options', 'nosniff');
        $response->headers->remove('X-Powered-By');
        // The PHP runtime adds X-Powered-By outside the response object.
        if (! headers_sent()) {
            header_remove('X-Powered-By');
        }

        return $response;
    }
}
