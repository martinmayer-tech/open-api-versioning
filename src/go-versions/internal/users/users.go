// Package users holds the version-neutral user model, the Service interface
// every version reads through, the in-memory seed, and the shared HTTP helpers.
package users

import (
	"encoding/json"
	"fmt"
	"net/http"
	"strconv"
)

// User is the domain entity. Each version renders its own representation of it.
type User struct {
	ID         int
	GivenName  string
	FamilyName string
}

// Service reads users. app.New passes one Service to every version factory.
type Service interface {
	Get(id int) (User, bool)
}

// SeedStore is the in-memory store that this component owns (ADR-0009).
type SeedStore struct {
	users map[int]User
}

// NewSeedStore returns a store that holds the two seed users.
func NewSeedStore() *SeedStore {
	return &SeedStore{users: map[int]User{
		1: {ID: 1, GivenName: "Ada", FamilyName: "Lovelace"},
		2: {ID: 2, GivenName: "Alan", FamilyName: "Turing"},
	}}
}

// Get returns the user with the given id, and false when none exists.
func (s *SeedStore) Get(id int) (User, bool) {
	u, ok := s.users[id]
	return u, ok
}

// ErrorBody is the JSON error envelope that every version returns.
type ErrorBody struct {
	Error struct {
		Code    string `json:"code"`
		Message string `json:"message"`
	} `json:"error"`
}

// Handler serves GET /users/{id}. render turns a User into one version's representation.
func Handler(svc Service, render func(User) any) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /users/{id}", func(w http.ResponseWriter, r *http.Request) {
		raw := r.PathValue("id")
		id, err := strconv.Atoi(raw)
		if err != nil {
			writeError(w, http.StatusBadRequest, "INVALID_ID", fmt.Sprintf("The id %q is not an integer.", capEcho(raw)))
			return
		}
		u, ok := svc.Get(id)
		if !ok {
			writeError(w, http.StatusNotFound, "USER_NOT_FOUND", fmt.Sprintf("No user has id %d.", id))
			return
		}
		writeJSON(w, http.StatusOK, render(u))
	})
	return mux
}

// maxEcho caps the bytes of a rejected id that an error message quotes (ADR-0032).
const maxEcho = 64

// capEcho returns raw, or its first maxEcho bytes followed by "..." when it is longer.
func capEcho(raw string) string {
	if len(raw) <= maxEcho {
		return raw
	}
	return raw[:maxEcho] + "..."
}

func writeError(w http.ResponseWriter, status int, code, message string) {
	var body ErrorBody
	body.Error.Code = code
	body.Error.Message = message
	writeJSON(w, status, body)
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}
