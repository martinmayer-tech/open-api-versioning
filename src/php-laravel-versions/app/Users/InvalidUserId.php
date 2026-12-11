<?php

namespace App\Users;

use Illuminate\Contracts\Debug\ShouldntReport;
use Illuminate\Http\JsonResponse;
use RuntimeException;

/** A non-integer id. Laravel calls render() and skips the log. */
final class InvalidUserId extends RuntimeException implements ShouldntReport
{
    /** The most bytes of the raw id that the message quotes (ADR-0029). */
    public const ECHO_CAP = 64;

    public function __construct(private readonly string $raw)
    {
        parent::__construct('invalid user id');
    }

    public function render(): JsonResponse
    {
        return ErrorBody::response(400, 'INVALID_ID', sprintf('The id "%s" is not an integer.', self::echo($this->raw)));
    }

    /** Quotes at most ECHO_CAP bytes, cut on a UTF-8 boundary, then "...". */
    public static function echo(string $raw): string
    {
        if (strlen($raw) <= self::ECHO_CAP) {
            return $raw;
        }

        return mb_strcut($raw, 0, self::ECHO_CAP, 'UTF-8').'...';
    }
}
