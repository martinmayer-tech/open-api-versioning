package app

import (
	"fmt"
	"net"
	"net/netip"
	"strings"
)

// DefaultAddr is the listen address when ADDR is empty.
const DefaultAddr = "127.0.0.1:8080"

// ListenAddr checks the ADDR value before the server listens (ADR-0032).
// ADR-0004 keeps the prototype local with no auth, so the host must be
// localhost or a loopback IP. An empty host binds every interface, so it fails too.
func ListenAddr(addr string) (string, error) {
	if addr == "" {
		return DefaultAddr, nil
	}
	host, _, err := net.SplitHostPort(addr)
	if err != nil {
		return "", fmt.Errorf("ADDR %q is not host:port: %w", addr, err)
	}
	if strings.EqualFold(host, "localhost") {
		return addr, nil
	}
	if ip, err := netip.ParseAddr(host); err == nil && ip.IsLoopback() {
		return addr, nil
	}
	return "", fmt.Errorf("ADDR %q is not a loopback address. ADR-0004 keeps this server local", addr)
}
