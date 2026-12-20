package main

import (
	"bytes"
	"context"
	"errors"
	"io"
	"net/http"
	"regexp"
	"strings"
	"sync"
	"testing"
	"time"
)

func env(m map[string]string) func(string) string {
	return func(k string) string { return m[k] }
}

// 0000038 GO-07: a non-loopback ADDR is a usage error and nothing listens.
func TestRunRefusesBadAddr(t *testing.T) {
	for _, addr := range []string{"0.0.0.0:0", "nonsense"} {
		var out bytes.Buffer
		err := run(context.Background(), env(map[string]string{"ADDR": addr}), &out)
		if !errors.Is(err, errUsage) || !strings.Contains(err.Error(), addr) {
			t.Errorf("ADDR %q: err = %v; want a usage error naming it", addr, err)
		}
	}
}

// 0000038 GO-07: a port in use is a listen error, not a usage error.
func TestRunReportsListenError(t *testing.T) {
	err := run(context.Background(), env(map[string]string{"ADDR": "127.0.0.1:99999"}), io.Discard)
	if err == nil || errors.Is(err, errUsage) {
		t.Errorf("err = %v; want a listen error", err)
	}
}

// lineWriter passes each write to a channel, so a test can wait for the log line.
type lineWriter struct {
	mu    sync.Mutex
	lines chan string
}

func (w *lineWriter) Write(p []byte) (int, error) {
	w.mu.Lock()
	defer w.mu.Unlock()
	select {
	case w.lines <- string(p):
	default:
	}
	return len(p), nil
}

// 0000038 GO-07: run serves on port 0 and stops when its context ends.
func TestRunServesUntilCancelled(t *testing.T) {
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	out := &lineWriter{lines: make(chan string, 1)}
	done := make(chan error, 1)
	go func() { done <- run(ctx, env(map[string]string{"ADDR": "127.0.0.1:0"}), out) }()
	var line string
	select {
	case line = <-out.lines:
	case err := <-done:
		t.Fatalf("run returned early: %v", err)
	case <-time.After(5 * time.Second):
		t.Fatal("no listening line")
	}
	addr := regexp.MustCompile(`127\.0\.0\.1:\d+`).FindString(line)
	if addr == "" {
		t.Fatalf("log line %q names no address", line)
	}
	res, err := http.Get("http://" + addr + "/api/v1/users/1")
	if err != nil {
		t.Fatal(err)
	}
	_, _ = io.Copy(io.Discard, res.Body)
	res.Body.Close()
	if res.StatusCode != http.StatusOK {
		t.Errorf("status = %d; want 200", res.StatusCode)
	}
	cancel()
	select {
	case err := <-done:
		if err != nil {
			t.Errorf("run = %v; want nil after cancel", err)
		}
	case <-time.After(5 * time.Second):
		t.Fatal("run did not stop")
	}
}
