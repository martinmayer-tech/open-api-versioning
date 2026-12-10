<?php

namespace App\Versions;

/** The retiring versions, keyed by path prefix such as /api/v1/ (ADR-0025). */
final readonly class RetiringVersions
{
    /** @param array<string, Retirement> $byPrefix */
    public function __construct(public array $byPrefix = [])
    {
    }

    /** @return array{Deprecation: string, Sunset: string}|null */
    public function headersFor(string $path): ?array
    {
        foreach ($this->byPrefix as $prefix => $retirement) {
            if (str_starts_with($path, $prefix)) {
                return $retirement->headers();
            }
        }

        return null;
    }
}
