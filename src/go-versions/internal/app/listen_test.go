package app

import "testing"

// 0000026 REQ-002 AC-1: loopback values pass, and an empty value gives the default.
func TestListenAddrAcceptsLoopback(t *testing.T) {
	cases := map[string]string{
		"":               "127.0.0.1:8080",
		"127.0.0.1:9000": "127.0.0.1:9000",
		"127.0.0.2:9000": "127.0.0.2:9000",
		"localhost:9000": "localhost:9000",
		"LOCALHOST:9000": "LOCALHOST:9000",
		"[::1]:9000":     "[::1]:9000",
	}
	for in, want := range cases {
		got, err := ListenAddr(in)
		if err != nil || got != want {
			t.Errorf("ListenAddr(%q) = %q, %v; want %q", in, got, err, want)
		}
	}
}

// 0000026 REQ-002 AC-2: an empty or non-loopback host fails.
func TestListenAddrRefusesOtherHosts(t *testing.T) {
	for _, in := range []string{"0.0.0.0:8080", ":8080", "[::]:8080", "192.168.1.10:8080", "8080", "example.com:8080"} {
		if got, err := ListenAddr(in); err == nil {
			t.Errorf("ListenAddr(%q) = %q, nil; want an error", in, got)
		}
	}
}
