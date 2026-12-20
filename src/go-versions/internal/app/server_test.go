package app

import (
	"bufio"
	"io"
	"net"
	"net/http"
	"testing"
	"time"
)

// 0000038 REQ-002 AC-2: the server builder bounds each connection.
func TestNewServerSetsLimits(t *testing.T) {
	h := http.NotFoundHandler()
	srv := NewServer("127.0.0.1:0", h)
	if srv.Addr != "127.0.0.1:0" || srv.Handler == nil {
		t.Errorf("Addr = %q Handler = %v", srv.Addr, srv.Handler)
	}
	if srv.ReadHeaderTimeout != 5*time.Second {
		t.Errorf("ReadHeaderTimeout = %s; want 5s", srv.ReadHeaderTimeout)
	}
	for name, d := range map[string]time.Duration{
		"ReadTimeout":  srv.ReadTimeout,
		"WriteTimeout": srv.WriteTimeout,
		"IdleTimeout":  srv.IdleTimeout,
	} {
		if d <= 0 {
			t.Errorf("%s = %s; want above zero", name, d)
		}
	}
	if srv.MaxHeaderBytes != 64<<10 {
		t.Errorf("MaxHeaderBytes = %d; want %d", srv.MaxHeaderBytes, 64<<10)
	}
}

// 0000038 security review: OPTIONS * reaches the handler, so the host rule applies to it.
func TestNewServerSendsOptionsStarToHandler(t *testing.T) {
	l, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatal(err)
	}
	srv := NewServer(l.Addr().String(), allowHost(http.NotFoundHandler()))
	go func() { _ = srv.Serve(l) }()
	t.Cleanup(func() { _ = srv.Close() })
	conn, err := net.Dial("tcp", l.Addr().String())
	if err != nil {
		t.Fatal(err)
	}
	defer conn.Close()
	_, _ = io.WriteString(conn, "OPTIONS * HTTP/1.1\r\nHost: evil.example\r\nConnection: close\r\n\r\n")
	resp, err := http.ReadResponse(bufio.NewReader(conn), nil)
	if err != nil {
		t.Fatal(err)
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusBadRequest {
		t.Errorf("OPTIONS * with a foreign host = %d; want 400", resp.StatusCode)
	}
}
