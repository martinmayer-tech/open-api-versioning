// Command server serves the users contract in every registered major version.
package main

import (
	"log"
	"net/http"
	"os"
	"time"

	"goversions/internal/app"
	"goversions/internal/users"
)

func main() {
	addr := os.Getenv("ADDR")
	if addr == "" {
		addr = "127.0.0.1:8080"
	}
	log.Printf("listening on %s", addr)
	srv := &http.Server{
		Addr:              addr,
		Handler:           app.New(users.NewSeedStore()),
		ReadHeaderTimeout: 5 * time.Second,
	}
	log.Fatal(srv.ListenAndServe())
}
