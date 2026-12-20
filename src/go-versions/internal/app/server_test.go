package app

import (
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
