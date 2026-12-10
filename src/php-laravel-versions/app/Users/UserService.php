<?php

namespace App\Users;

/** Reads users. The container binds one implementation for every version. */
interface UserService
{
    public function find(int $id): ?User;
}
