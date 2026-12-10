<?php

namespace App\Users;

use Illuminate\Contracts\Debug\ShouldntReport;
use Illuminate\Http\JsonResponse;
use RuntimeException;

/** No user has the id. Laravel calls render() and skips the log. */
final class UserNotFound extends RuntimeException implements ShouldntReport
{
    public function __construct(private readonly int $id)
    {
        parent::__construct('user not found');
    }

    public function render(): JsonResponse
    {
        return ErrorBody::response(404, 'USER_NOT_FOUND', sprintf('No user has id %d.', $this->id));
    }
}
