<?php

namespace App\Versions;

use DateTimeImmutable;
use DateTimeZone;
use InvalidArgumentException;

/**
 * The deprecation and sunset times of one major version.
 * A version folder's retirement.php returns one to mark the version as retiring.
 */
final readonly class Retirement
{
    public function __construct(
        public DateTimeImmutable $deprecatedAt,
        public DateTimeImmutable $sunsetAt,
    ) {
        if ($sunsetAt <= $deprecatedAt) {
            throw new InvalidArgumentException('The sunset must come after the deprecation.');
        }
    }

    /**
     * Deprecation follows RFC 9745 and Sunset follows RFC 8594.
     *
     * @return array{Deprecation: string, Sunset: string}
     */
    public function headers(): array
    {
        return [
            'Deprecation' => '@'.$this->deprecatedAt->getTimestamp(),
            'Sunset' => $this->sunsetAt->setTimezone(new DateTimeZone('UTC'))->format('D, d M Y H:i:s').' GMT',
        ];
    }
}
