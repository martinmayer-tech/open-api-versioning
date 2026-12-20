package system

import (
	"os"
	"regexp"
	"strings"
	"testing"
)

func workflow(t *testing.T) string {
	t.Helper()
	b, err := os.ReadFile("../../../../.github/workflows/go-versions.yml")
	if err != nil {
		t.Fatal(err)
	}
	return string(b)
}

// 0000026 REQ-003 AC-1: the workflow pins the image and Go release, and spares main.
func TestWorkflowIsPinned(t *testing.T) {
	w := workflow(t)
	for _, want := range []string{
		"runs-on: ubuntu-26.04",
		"go-version: 1.27.5",
		`test "$(go env GOVERSION)" = go1.27.5`,
		"govulncheck@v1.10.0",
		"cancel-in-progress: ${{ github.ref != 'refs/heads/main' }}",
	} {
		if !strings.Contains(w, want) {
			t.Errorf("workflow lacks %q", want)
		}
	}
	if strings.Contains(w, "ubuntu-latest") || strings.Contains(w, "go-version-file") {
		t.Error("workflow still floats the image or the Go release")
	}
}

// 0000026 REQ-003 AC-2: every action pins a full SHA with an exact release comment.
func TestWorkflowActionsPinExactReleases(t *testing.T) {
	pin := regexp.MustCompile(`@[0-9a-f]{40} # v\d+\.\d+\.\d+$`)
	n := 0
	for _, line := range strings.Split(workflow(t), "\n") {
		if strings.Contains(line, "uses:") {
			n++
			if !pin.MatchString(line) {
				t.Errorf("unpinned action: %s", strings.TrimSpace(line))
			}
		}
	}
	if n == 0 {
		t.Error("no uses: lines found")
	}
}

// 0000038 REQ-004 AC-3: push and pull_request trigger on main only.
func TestWorkflowTriggersOnMainOnly(t *testing.T) {
	branches := regexp.MustCompile(`(?m)^\s+branches:\s*(.*)$`)
	found := branches.FindAllStringSubmatch(workflow(t), -1)
	if len(found) != 2 {
		t.Fatalf("found %d branches: lines; want 2 (push and pull_request)", len(found))
	}
	for _, m := range found {
		if got := strings.TrimSpace(m[1]); got != "[ main ]" {
			t.Errorf("branches: %s; want [ main ]", got)
		}
	}
	if strings.Contains(workflow(t), "master") {
		t.Error("workflow still names master")
	}
}
