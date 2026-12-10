// Package v2 serves major version 2, where a user has separate given and family names.
package v2

import (
	"net/http"

	"goversions/internal/users"
	"goversions/internal/versions"
)

func init() { versions.Register("v2", New) }

type userV2 struct {
	ID         int    `json:"id"`
	GivenName  string `json:"givenName"`
	FamilyName string `json:"familyName"`
}

// New returns the v2 routes, reading users through svc.
func New(svc users.Service) http.Handler {
	return users.Handler(svc, func(u users.User) any {
		return userV2{ID: u.ID, GivenName: u.GivenName, FamilyName: u.FamilyName}
	})
}
