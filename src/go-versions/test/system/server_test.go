package system

import (
	"context"
	"errors"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

// 0000026 REQ-002 AC-3: the built server refuses a non-loopback ADDR with exit status 2.
func TestServerRefusesNonLoopbackAddr(t *testing.T) {
	bin := filepath.Join(t.TempDir(), "server")
	if out, err := exec.Command("go", "build", "-o", bin, "goversions/cmd/server").CombinedOutput(); err != nil {
		t.Fatalf("go build: %v\n%s", err, out)
	}
	// A server that ignores the check would listen for ever, so the context stops it.
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	cmd := exec.CommandContext(ctx, bin)
	cmd.Env = append(os.Environ(), "ADDR=0.0.0.0:0")
	out, err := cmd.CombinedOutput()
	var exit *exec.ExitError
	if !errors.As(err, &exit) || exit.ExitCode() != 2 {
		t.Fatalf("exit = %v; want status 2\n%s", err, out)
	}
	if !strings.Contains(string(out), "0.0.0.0:0") {
		t.Errorf("output %q does not name the address", out)
	}
}
