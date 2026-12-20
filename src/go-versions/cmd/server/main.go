// Command server serves the users contract in every registered major version.
package main

import (
	"context"
	"errors"
	"fmt"
	"io"
	"log"
	"net"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"goversions/internal/app"
	"goversions/internal/users"
)

// errUsage marks a bad setting, which exits with status 2.
var errUsage = errors.New("bad setting")

func main() {
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	if err := run(ctx, os.Getenv, os.Stderr); err != nil {
		fmt.Fprintln(os.Stderr, err)
		stop()
		if errors.Is(err, errUsage) {
			os.Exit(2)
		}
		os.Exit(1)
	}
}

// run serves until ctx ends, then shuts the server down. It reads ADDR through getenv
// and logs to out. It returns an error that wraps errUsage for a bad ADDR.
func run(ctx context.Context, getenv func(string) string, out io.Writer) error {
	addr, err := app.ListenAddr(getenv("ADDR"))
	if err != nil {
		return fmt.Errorf("%w: %w", errUsage, err)
	}
	ln, err := net.Listen("tcp", addr)
	if err != nil {
		return err
	}
	srv := app.NewServer(addr, app.New(users.NewSeedStore()))
	srv.ErrorLog = log.New(out, "", log.LstdFlags)
	srv.ErrorLog.Printf("listening on %s", ln.Addr())
	served := make(chan error, 1)
	go func() { served <- srv.Serve(ln) }()
	select {
	case err := <-served:
		return err
	case <-ctx.Done():
	}
	shutdownCtx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	if err := srv.Shutdown(shutdownCtx); err != nil {
		return err
	}
	if err := <-served; !errors.Is(err, http.ErrServerClosed) {
		return err
	}
	return nil
}
