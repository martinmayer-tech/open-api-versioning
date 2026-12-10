<?php

namespace App\Http;

use App\Versions\RetiringVersions;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Adds Deprecation and Sunset to every response of a retiring version.
 * It runs as global middleware, so the router's own 404 and 405 responses keep the headers.
 */
final class AddRetirementHeaders
{
    public function __construct(private readonly RetiringVersions $retiring)
    {
    }

    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);
        // The router decodes the path before it matches routes, so the prefix check does too.
        $headers = $this->retiring->headersFor(rawurldecode($request->getPathInfo()));
        if ($headers !== null) {
            $response->headers->add($headers);
        }

        return $response;
    }
}
