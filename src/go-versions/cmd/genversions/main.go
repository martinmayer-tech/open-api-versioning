// Command genversions writes all_gen.go. internal/versions/all/generate.go runs it through go generate.
package main

import (
	"flag"
	"fmt"
	"io"
	"os"

	"goversions/internal/genversions"
)

func main() {
	if err := run(os.Args[1:], os.Stderr); err != nil {
		fmt.Fprintln(os.Stderr, "genversions:", err)
		os.Exit(1)
	}
}

// run parses args, generates the import file and writes it. Flag errors go to stderr.
func run(args []string, stderr io.Writer) error {
	fs := flag.NewFlagSet("genversions", flag.ContinueOnError)
	fs.SetOutput(stderr)
	dir := fs.String("dir", "..", "folder that holds the vN packages")
	out := fs.String("out", "all_gen.go", "file to write")
	if err := fs.Parse(args); err != nil {
		return err
	}
	if fs.NArg() > 0 {
		return fmt.Errorf("unexpected arguments: %v", fs.Args())
	}
	src, err := genversions.Generate(*dir, genversions.VersionsImportPath)
	if err != nil {
		return err
	}
	return os.WriteFile(*out, src, 0o644)
}
