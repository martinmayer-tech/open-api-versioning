<?php

namespace Tests\Unit;

use PHPUnit\Framework\TestCase;

// Covers 0000027 REQ-003: the workflow pins its image, PHP minor, Composer, and actions.
final class WorkflowTest extends TestCase
{
    private static function workflow(): string
    {
        return (string) file_get_contents(dirname(__DIR__, 4).'/.github/workflows/php-laravel-versions.yml');
    }

    // Covers 0000027 REQ-003 AC-1.
    public function test_workflow_is_pinned(): void
    {
        $w = self::workflow();
        foreach ([
            'runs-on: ubuntu-26.04',
            "php-version: '8.3'",
            'tools: composer:2.11.4',
            'PHP_MAJOR_VERSION.".".PHP_MINOR_VERSION',
            'Composer version 2.11.4',
            'composer audit',
            "cancel-in-progress: \${{ github.ref != 'refs/heads/main' }}",
        ] as $want) {
            $this->assertStringContainsString($want, $w);
        }
        $this->assertStringNotContainsString('ubuntu-latest', $w);
        $this->assertStringNotContainsString('composer:v2', $w);
    }

    // Covers 0000027 REQ-003 AC-2.
    public function test_actions_pin_exact_releases(): void
    {
        $lines = preg_grep('/uses:/', explode("\n", self::workflow()));
        $this->assertNotEmpty($lines);
        foreach ($lines as $line) {
            $this->assertMatchesRegularExpression('/@[0-9a-f]{40} # v?\d+\.\d+\.\d+$/', $line);
        }
    }

    // Covers 0000039 REQ-004 AC-2: the workflow triggers on main only.
    public function test_triggers_name_main_only(): void
    {
        $branches = preg_grep('/^\s*branches:/', explode("\n", self::workflow()));
        $this->assertCount(2, $branches);
        foreach ($branches as $line) {
            $this->assertSame('branches: [ main ]', trim($line));
        }
        $this->assertStringNotContainsString('master', self::workflow());
    }
}
