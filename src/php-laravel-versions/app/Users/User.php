<?php

namespace App\Users;

/** The version-neutral user. Each version renders its own representation. */
final readonly class User
{
    public function __construct(
        public int $id,
        public string $givenName,
        public string $familyName,
    ) {
    }
}
