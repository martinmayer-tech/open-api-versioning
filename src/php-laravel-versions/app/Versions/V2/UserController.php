<?php

namespace App\Versions\V2;

use App\Users\UserId;
use App\Users\UserNotFound;
use App\Users\UserService;
use Illuminate\Http\JsonResponse;

/** Major version 2: a user has separate given and family names. */
final class UserController
{
    public function show(string $id, UserService $users): JsonResponse
    {
        $userId = UserId::parse($id);
        $user = $users->find($userId) ?? throw new UserNotFound($userId);

        return new JsonResponse(['id' => $user->id, 'givenName' => $user->givenName, 'familyName' => $user->familyName]);
    }
}
