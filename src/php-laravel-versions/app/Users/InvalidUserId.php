<?php

namespace App\Users;

use Illuminate\Contracts\Debug\ShouldntReport;
use Illuminate\Http\JsonResponse;
use RuntimeException;

/** A non-integer id. Laravel calls render() and skips the log. */
final class InvalidUserId extends RuntimeException implements ShouldntReport
{
    public function __construct(private readonly string $raw)
    {
        parent::__construct('invalid user id');
    }

    public function render(): JsonResponse
    {
        return ErrorBody::response(400, 'INVALID_ID', sprintf('The id "%s" is not an integer.', $this->raw));
    }
}
