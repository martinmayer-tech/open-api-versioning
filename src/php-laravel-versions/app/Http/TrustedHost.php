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
            return new JsonResponse(['message' => 'Host not allowed.'], Response::HTTP_BAD_REQUEST);
        }

        return $next($request);
    }

    /** True when the host name, with any port removed, is a loopback name in any letter case. */
    public static function allows(?string $host): bool
    {
        $name = preg_replace('/:\d+$/', '', $host ?? '');

        return in_array(strtolower($name), self::ALLOWED, true);
    }
}
