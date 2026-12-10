// Package v1 serves major version 1, where a user has one name field.
package v1

import (
	"net/http"

	"goversions/internal/users"
	"goversions/internal/versions"
)

func init() { versions.Register("v1", New) }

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
