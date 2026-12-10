// Command server serves the users contract in every registered major version.
package main

import (
	"log"
	"net/http"
	"os"

	"goversions/internal/app"
	"goversions/internal/users"
)

func main() {
	addr := os.Getenv("ADDR")
	if addr == "" {
		addr = "127.0.0.1:8080"
	}
	log.Printf("listening on %s", addr)
	log.Fatal(http.ListenAndServe(addr, app.New(users.NewSeedStore())))
}
