<?php

namespace App\Users;

use Illuminate\Http\JsonResponse;

/** The JSON error envelope that every version returns. */
final class ErrorBody
{
    public static function response(int $status, string $code, string $message): JsonResponse
    {
        return new JsonResponse(['error' => ['code' => $code, 'message' => $message]], $status);
    }
}
