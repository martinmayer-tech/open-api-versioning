<?php

namespace App\Users;

/** The in-memory seed that this component owns (ADR-0011). */
final class SeedUserService implements UserService
{
    /** @var array<int, User> */
    private array $users;

    public function __construct()
    {
        $this->users = [
            1 => new User(1, 'Ada', 'Lovelace'),
            2 => new User(2, 'Alan', 'Turing'),
        ];
    }

    public function find(int $id): ?User
    {
        return $this->users[$id] ?? null;
    }
}
