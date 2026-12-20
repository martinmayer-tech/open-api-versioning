package app

import (
	"net/http"
	"time"
)

// NewServer returns a server for h on addr that bounds each connection (ADR-0042).
// It turns off the built-in OPTIONS * reply, so the host rule in h applies to it too.
func NewServer(addr string, h http.Handler) *http.Server {
	return &http.Server{
		Addr:              addr,
		Handler:           h,
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       10 * time.Second,
		WriteTimeout:      10 * time.Second,
		IdleTimeout:       60 * time.Second,
		MaxHeaderBytes:    64 << 10,

		DisableGeneralOptionsHandler: true,
	}
}
