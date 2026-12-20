package versions

import (
	"fmt"
	"net/http"
	"strconv"
	"time"
)

// Retirement holds the deprecation and sunset times of one major version.
// A version package passes one to Retire in init() to mark the version as retiring.
type Retirement struct {
	DeprecatedAt time.Time
	SunsetAt     time.Time
}

// Headers returns the Deprecation value (RFC 9745) and the Sunset value (RFC 8594).
func (r Retirement) Headers() (deprecation, sunset string) {
	return "@" + strconv.FormatInt(r.DeprecatedAt.Unix(), 10), r.SunsetAt.UTC().Format(http.TimeFormat)
}

// Retirements maps a version name such as "v1" to its Retirement.
type Retirements map[string]Retirement

// Retire stores r under name. It panics on a bad name, a duplicate, a zero time,
// or a sunset that does not come after the deprecation.
func (rs Retirements) Retire(name string, r Retirement) {
	if !namePattern.MatchString(name) {
		panic(fmt.Sprintf("versions: name %q does not match %s", name, namePattern))
	}
	if r.DeprecatedAt.IsZero() || r.SunsetAt.IsZero() {
		panic(fmt.Sprintf("versions: %s retirement needs both times", name))
	}
	if !r.SunsetAt.After(r.DeprecatedAt) {
		panic(fmt.Sprintf("versions: %s sunset must come after its deprecation", name))
	}
	if _, dup := rs[name]; dup {
		panic(fmt.Sprintf("versions: %s retired twice", name))
	}
	rs[name] = r
}

var defaultRetirements = Retirements{}

// Retire adds a retirement to the process-wide map. Call it from init().
func Retire(name string, r Retirement) { defaultRetirements.Retire(name, r) }

// AllRetirements returns a copy of the process-wide retirements.
func AllRetirements() Retirements {
	out := make(Retirements, len(defaultRetirements))
	for k, v := range defaultRetirements {
		out[k] = v
	}
	return out
}
