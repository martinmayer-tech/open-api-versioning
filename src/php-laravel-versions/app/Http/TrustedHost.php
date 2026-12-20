<?php

namespace App\Http;

use Closure;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Answers 400 to any Host header outside the loopback names (ADR-0038, ADR-0039).
 * This blocks DNS rebinding. It reads the raw header and trusts no proxy header.
 */
final class TrustedHost
{
    private const ALLOWED = ['localhost', '127.0.0.1', '[::1]'];

    public function handle(Request $request, Closure $next): Response
    {
        if (! self::allows($request->headers->get('Host'))) {
            // Global middleware skips the router's prepare step, so set the protocol from the request here.
            return (new JsonResponse(['message' => 'Host not allowed.'], Response::HTTP_BAD_REQUEST))->prepare($request);
        }

        return $next($request);
    }

    /** True when the host is a loopback name in any letter case, with an optional port from 1 to 65535. */
    public static function allows(?string $host): bool
    {
        if (preg_match('/\A(?<name>[^:]*|\[::1\])(?::(?<port>[1-9]\d{0,4}))?\z/', $host ?? '', $parts) !== 1) {
            return false;
        }
        $port = (int) ($parts['port'] ?? 1);

        return in_array(strtolower($parts['name']), self::ALLOWED, true) && $port <= 65535;
    }
}
