<?php

namespace Tests\Unit;

use App\Versions\Retirement;
use DateTimeImmutable;
use DateTimeZone;
use InvalidArgumentException;
use PHPUnit\Framework\TestCase;

// Covers 0000013 REQ-002 AC-1: the header formats and the date rules.
final class RetirementTest extends TestCase
{
    private function utc(string $time): DateTimeImmutable
    {
        return new DateTimeImmutable($time, new DateTimeZone('UTC'));
    }

    public function test_formats_both_headers(): void
    {
        $retirement = new Retirement($this->utc('2026-12-01 00:00:00'), $this->utc('2027-06-30 23:59:59'));

        $this->assertSame(
            ['Deprecation' => '@1796083200', 'Sunset' => 'Wed, 30 Jun 2027 23:59:59 GMT'],
            $retirement->headers(),
        );
    }

    public function test_sunset_is_sent_in_gmt_from_any_zone(): void
    {
        $berlin = new DateTimeZone('Europe/Berlin');
        $retirement = new Retirement(
            $this->utc('2026-12-01 00:00:00')->setTimezone($berlin),
            $this->utc('2027-06-30 23:59:59')->setTimezone($berlin),
        );

        $this->assertSame('Wed, 30 Jun 2027 23:59:59 GMT', $retirement->headers()['Sunset']);
        $this->assertSame('@1796083200', $retirement->headers()['Deprecation']);
    }

    public function test_refuses_a_sunset_before_the_deprecation(): void
    {
        $this->expectException(InvalidArgumentException::class);
        new Retirement($this->utc('2027-06-30 23:59:59'), $this->utc('2026-12-01 00:00:00'));
    }

    public function test_refuses_equal_times(): void
    {
        $this->expectException(InvalidArgumentException::class);
        new Retirement($this->utc('2027-06-30 23:59:59'), $this->utc('2027-06-30 23:59:59'));
    }
}
