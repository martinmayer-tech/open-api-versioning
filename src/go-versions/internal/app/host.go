package app

import (
	"net/http"
	"strings"

	"goversions/internal/users"
)

// allowHost answers 400 HOST_NOT_ALLOWED unless r.Host is a loopback name (ADR-0042).
// Go sets r.Host from an absolute-form target and refuses two Host headers itself,
// so this one check covers both cases.
func allowHost(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if !allowedHost(r.Host) {
			users.WriteError(w, http.StatusBadRequest, "HOST_NOT_ALLOWED", "The Host header is not a loopback name.")
			return
		}
		next.ServeHTTP(w, r)
	})
}

// allowedHost reports whether host is localhost, 127.0.0.1, or [::1] in any case,
// with no port or a decimal port from 1 to 65535 with no leading zero.
func allowedHost(host string) bool {
	name, port := host, ""
	if strings.HasPrefix(host, "[") {
		end := strings.IndexByte(host, ']')
		if end < 0 {
			return false
		}
		name, port = host[:end+1], host[end+1:]
		if port != "" && port[0] != ':' {
			return false
		}
		port = strings.TrimPrefix(port, ":")
		if port == "" && len(host) > end+1 {
			return false
		}
	} else if i := strings.IndexByte(host, ':'); i >= 0 {
		name, port = host[:i], host[i+1:]
		if port == "" {
			return false
		}
	}
	if !strings.EqualFold(name, "localhost") && name != "127.0.0.1" && name != "[::1]" {
		return false
	}
	return port == "" || validPort(port)
}

// validPort reports whether port is a decimal from 1 to 65535 with no leading zero.
func validPort(port string) bool {
	if len(port) > 5 || port[0] == '0' {
		return false
	}
	n := 0
	for i := 0; i < len(port); i++ {
		if port[i] < '0' || port[i] > '9' {
			return false
		}
		n = n*10 + int(port[i]-'0')
	}
	return n <= 65535
}
