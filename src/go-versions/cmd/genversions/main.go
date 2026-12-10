// Command genversions writes all_gen.go. internal/versions/all/generate.go runs it through go generate.
package main

import (
	"flag"
	"log"
	"os"

	"goversions/internal/genversions"
)

func main() {
	dir := flag.String("dir", "..", "folder that holds the vN packages")
	out := flag.String("out", "all_gen.go", "file to write")
	flag.Parse()
	src, err := genversions.Generate(*dir, genversions.VersionsImportPath)
	if err != nil {
		log.Fatal(err)
	}
	if err := os.WriteFile(*out, src, 0o644); err != nil {
		log.Fatal(err)
	}
}
