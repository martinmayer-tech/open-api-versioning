// Command server serves the users contract in every registered major version.
package main

import (
	"fmt"
	"log"
	"net/http"
	"os"
	"time"

	"goversions/internal/app"
	"goversions/internal/users"
)

func main() {
	addr, err := app.ListenAddr(os.Getenv("ADDR"))
	if err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(2)
	}
	log.Printf("listening on %s", addr)
	srv := &http.Server{
		Addr:              addr,
		Handler:           app.New(users.NewSeedStore()),
		ReadHeaderTimeout: 5 * time.Second,
	}
	log.Fatal(srv.ListenAndServe())
}
