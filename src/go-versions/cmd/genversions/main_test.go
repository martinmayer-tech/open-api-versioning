package main

import (
	"bytes"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

// Covers REQ-004: run writes the import file for the folders it finds.
func TestRunWritesImportFile(t *testing.T) {
	dir := t.TempDir()
	if err := os.Mkdir(filepath.Join(dir, "v1"), 0o755); err != nil {
		t.Fatal(err)
	}
	out := filepath.Join(dir, "all_gen.go")
	var stderr bytes.Buffer
	if err := run([]string{"-dir", dir, "-out", out}, &stderr); err != nil {
		t.Fatalf("run: %v", err)
	}
	src, err := os.ReadFile(out)
	if err != nil {
		t.Fatal(err)
	}
	if !strings.Contains(string(src), `_ "goversions/internal/versions/v1"`) {
		t.Errorf("output lacks the v1 import:\n%s", src)
	}
}

// Covers REQ-004: run reports each failure as an error and writes nothing.
func TestRunFails(t *testing.T) {
	dir := t.TempDir()
	if err := os.Mkdir(filepath.Join(dir, "v01"), 0o755); err != nil {
		t.Fatal(err)
	}
	cases := map[string][]string{
		"bad flag":       {"-nope"},
		"stray argument": {"-dir", dir, "extra"},
		"missing folder": {"-dir", filepath.Join(dir, "absent"), "-out", filepath.Join(dir, "a.go")},
		"bad folder":     {"-dir", dir, "-out", filepath.Join(dir, "b.go")},
		"unwritable out": {"-dir", t.TempDir(), "-out", filepath.Join(dir, "no", "such", "c.go")},
	}
	for name, args := range cases {
		t.Run(name, func(t *testing.T) {
			var stderr bytes.Buffer
			err := run(args, &stderr)
			if err == nil {
				t.Fatalf("run(%q) returned no error", args)
			}
			// main adds the "genversions:" prefix once, so the error must not carry it.
			if strings.HasPrefix(err.Error(), "genversions:") {
				t.Errorf("run(%q) error %q repeats the command prefix", args, err)
			}
		})
	}
	for _, f := range []string{"a.go", "b.go"} {
		if _, err := os.Stat(filepath.Join(dir, f)); err == nil {
			t.Errorf("run wrote %s on failure", f)
		}
	}
}
