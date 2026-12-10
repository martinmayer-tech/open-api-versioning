// Package v1 serves major version 1, where a user has one name field.
package v1

import (
	"net/http"
	"time"

	"goversions/internal/users"
	"goversions/internal/versions"
)

// Retirement holds the v1 dates from ADR-0021: deprecated on 2026-12-01,
// retiring at the end of 2027-06-30.
var Retirement = versions.Retirement{
	DeprecatedAt: time.Date(2026, 12, 1, 0, 0, 0, 0, time.UTC),
	SunsetAt:     time.Date(2027, 6, 30, 23, 59, 59, 0, time.UTC),
}

func init() {
	versions.Register("v1", New)
	versions.Retire("v1", Retirement)
}

type userV1 struct {
	ID   int    `json:"id"`
	Name string `json:"name"`
}

// New returns the v1 routes, reading users through svc.
func New(svc users.Service) http.Handler {
	return users.Handler(svc, func(u users.User) any {
		return userV1{ID: u.ID, Name: u.GivenName + " " + u.FamilyName}
	})
}
