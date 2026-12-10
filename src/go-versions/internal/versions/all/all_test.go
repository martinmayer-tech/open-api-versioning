package all

import (
	"bytes"
	"os"
	"testing"

	"goversions/internal/genversions"
)

// TestGeneratedFileIsCurrent fails when a vN folder exists but go generate has not run.
// Covers REQ-003 AC-1.
func TestGeneratedFileIsCurrent(t *testing.T) {
	want, err := genversions.Generate("..", genversions.VersionsImportPath)
	if err != nil {
		t.Fatal(err)
	}
	got, err := os.ReadFile("all_gen.go")
	if err != nil {
		t.Fatal(err)
	}
	if !bytes.Equal(got, want) {
		t.Errorf("all_gen.go is stale. Run go generate ./... in src/go-versions.\nwant:\n%s", want)
	}
}
