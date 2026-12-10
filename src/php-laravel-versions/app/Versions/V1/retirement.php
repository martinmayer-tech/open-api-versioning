<?php

use App\Versions\Retirement;

// v1 became deprecated on 2026-12-01 and retires at the end of 2027-06-30 (ADR-0021).
return new Retirement(
    new DateTimeImmutable('2026-12-01T00:00:00Z'),
    new DateTimeImmutable('2027-06-30T23:59:59Z'),
);
