package versions

import (
	"os"
	"os/exec"
	"path/filepath"
	"reflect"
	"runtime"
	"strings"
	"testing"
)

// versionPrefix is the import path that every vN package sits under.
const versionPrefix = "goversions/internal/versions"

// crossImports returns the deps of pkg that are other version packages under prefix.
func crossImports(pkg, prefix string, deps []string) []string {
	var out []string
	for _, dep := range deps {
		rest, ok := strings.CutPrefix(dep, prefix+"/")
		if ok && dep != pkg && namePattern.MatchString(rest) {
			out = append(out, dep)
		}
	}
	return out
}

// goBinary returns the go tool of the running toolchain, or skips the test without one.
func goBinary(t *testing.T) string {
	t.Helper()
	bin := filepath.Join(runtime.GOROOT(), "bin", "go")
	if _, err := os.Stat(bin); err != nil {
		t.Skipf("go binary unavailable: %v", err)
	}
	return bin
}

// listDeps runs go list -deps on pkg inside dir and returns one import path per line.
func listDeps(t *testing.T, goBin, dir, pkg string) []string {
	t.Helper()
	cmd := exec.Command(goBin, "list", "-deps", pkg)
	cmd.Dir = dir
	cmd.Env = append(os.Environ(), "GOWORK=off", "GOFLAGS=")
	out, err := cmd.Output()
	if err != nil {
		t.Fatalf("go list -deps %s: %v", pkg, err)
	}
	return strings.Fields(string(out))
}

// Covers REQ-004 AC-1.
func TestVersionPackagesImportNoOtherVersion(t *testing.T) {
	goBin := goBinary(t)
	entries, err := os.ReadDir(".")
	if err != nil {
		t.Fatal(err)
	}
	n := 0
	for _, e := range entries {
		if !e.IsDir() || !namePattern.MatchString(e.Name()) {
			continue
		}
		n++
		pkg := versionPrefix + "/" + e.Name()
		deps := listDeps(t, goBin, ".", "./"+e.Name())
		if !strings.Contains(strings.Join(deps, "\n"), pkg) {
			t.Errorf("go list -deps ./%s did not list %s", e.Name(), pkg)
		}
		if bad := crossImports(pkg, versionPrefix, deps); len(bad) > 0 {
			t.Errorf("%s imports other version packages: %v", pkg, bad)
		}
	}
	if n < 2 {
		t.Errorf("found %d version packages; want at least 2", n)
	}
}

// Covers REQ-004 AC-2 without touching real code.
func TestCrossImportsReportsPlantedImport(t *testing.T) {
	deps := []string{
		"fmt",
		versionPrefix,
		versionPrefix + "/all",
		versionPrefix + "/v1",
		versionPrefix + "/v10x",
		versionPrefix + "/v2",
		versionPrefix + "/v2/internal",
		"other/internal/versions/v3",
	}
	got := crossImports(versionPrefix+"/v2", versionPrefix, deps)
	if want := []string{versionPrefix + "/v1"}; !reflect.DeepEqual(got, want) {
		t.Errorf("crossImports = %v; want %v", got, want)
	}
	if got := crossImports(versionPrefix+"/v1", versionPrefix, []string{"fmt", versionPrefix + "/v1"}); got != nil {
		t.Errorf("crossImports on a clean package = %v; want none", got)
	}
}

// Covers REQ-004 AC-2: a scratch module where v2 imports v1 fails the real check.
func TestIsolationCheckCatchesPlantedModule(t *testing.T) {
	goBin := goBinary(t)
	dir := t.TempDir()
	files := map[string]string{
		"go.mod":   "module example\n\ngo 1.21\n",
		"v1/v1.go": "package v1\n\nconst Name = \"v1\"\n",
		"v2/v2.go": "package v2\n\nimport \"example/v1\"\n\nconst Name = v1.Name\n",
	}
	for name, body := range files {
		path := filepath.Join(dir, name)
		if err := os.MkdirAll(filepath.Dir(path), 0o755); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(path, []byte(body), 0o644); err != nil {
			t.Fatal(err)
		}
	}
	deps := listDeps(t, goBin, dir, "./v2")
	if got := crossImports("example/v2", "example", deps); !reflect.DeepEqual(got, []string{"example/v1"}) {
		t.Errorf("crossImports on planted module = %v; want [example/v1]", got)
	}
}
