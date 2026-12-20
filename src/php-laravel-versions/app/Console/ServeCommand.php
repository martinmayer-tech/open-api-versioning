<?php

namespace App\Console;

use Closure;
use Illuminate\Foundation\Console\ServeCommand as FrameworkServeCommand;
use Symfony\Component\Console\Attribute\AsCommand;

/** Replaces the framework serve command and refuses a host that is not loopback (ADR-0033). */
#[AsCommand(name: 'serve')]
final class ServeCommand extends FrameworkServeCommand
{
    /** A test passes a stand-in for the server, so the loopback branch runs in process. */
    public function __construct(private readonly ?Closure $serve = null)
    {
        parent::__construct();
    }

    public function handle()
    {
        $host = (string) $this->host();
        if (! LoopbackHost::allows($host)) {
            $this->components->error("Refusing to serve on {$host}. Use a loopback host such as 127.0.0.1 (ADR-0004).");

            return 2;
        }

        return $this->serve === null ? parent::handle() : ($this->serve)($this);
    }
}
