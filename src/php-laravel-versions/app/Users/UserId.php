<?php

namespace App\Users;

/** Parses the {id} path value. Up to 18 digits fit in a 64-bit int. */
final class UserId
{
    public static function parse(string $raw): int
    {
        if (preg_match('/^[0-9]{1,18}\z/', $raw) !== 1) {
            throw new InvalidUserId($raw);
        }

        return (int) $raw;
    }
}
