<?php

namespace App\Versions\V1;

use App\Users\UserId;
use App\Users\UserNotFound;
use App\Users\UserService;
use Illuminate\Http\JsonResponse;

/** Major version 1: a user has one name field. */
final class UserController
{
    public function show(string $id, UserService $users): JsonResponse
    {
        $userId = UserId::parse($id);
        $user = $users->find($userId) ?? throw new UserNotFound($userId);

        return new JsonResponse(['id' => $user->id, 'name' => $user->givenName.' '.$user->familyName]);
    }
}
