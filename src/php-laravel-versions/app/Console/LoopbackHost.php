<?php

namespace App\Console;

/** Decides whether a serve host keeps the app on the local machine (ADR-0029). */
final class LoopbackHost
{
    public static function allows(string $host): bool
    {
        $host = trim($host, '[]');
        if ($host === 'localhost') {
            return true;
        }
        if (filter_var($host, FILTER_VALIDATE_IP, FILTER_FLAG_IPV4) !== false) {
            return str_starts_with($host, '127.');
        }

        return filter_var($host, FILTER_VALIDATE_IP, FILTER_FLAG_IPV6) !== false && inet_pton($host) === inet_pton('::1');
    }
}
