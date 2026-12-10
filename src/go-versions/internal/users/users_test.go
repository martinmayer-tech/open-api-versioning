package users

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
)

// Covers REQ-001, REQ-002 (seed).
func TestSeedStoreHoldsTwoUsers(t *testing.T) {
	store := NewSeedStore()
	cases := map[int]User{
		1: {ID: 1, GivenName: "Ada", FamilyName: "Lovelace"},
		2: {ID: 2, GivenName: "Alan", FamilyName: "Turing"},
	}
	for id, want := range cases {
		got, ok := store.Get(id)
		if !ok || got != want {
			t.Errorf("Get(%d) = %+v, %v; want %+v, true", id, got, ok, want)
		}
	}
	if _, ok := store.Get(999); ok {
		t.Error("Get(999) found a user; want none")
	}
}

type shape struct {
	ID int `json:"id"`
}

func serve(t *testing.T, path string) *httptest.ResponseRecorder {
	t.Helper()
	h := Handler(NewSeedStore(), func(u User) any { return shape{ID: u.ID} })
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, path, nil))
	return rec
}

// Covers REQ-001 AC-1, REQ-002 AC-1 (shared handler).
func TestHandlerRendersKnownUser(t *testing.T) {
	rec := serve(t, "/users/2")
	if rec.Code != http.StatusOK {
		t.Fatalf("status = %d; want 200", rec.Code)
	}
	if ct := rec.Header().Get("Content-Type"); ct != "application/json" {
		t.Errorf("Content-Type = %q; want application/json", ct)
	}
	if body := rec.Body.String(); body != "{\"id\":2}\n" {
		t.Errorf("body = %q", body)
	}
}

// Covers REQ-001 AC-2, REQ-002 AC-2.
func TestHandlerReturnsNotFoundBody(t *testing.T) {
	rec := serve(t, "/users/999")
	if rec.Code != http.StatusNotFound {
		t.Fatalf("status = %d; want 404", rec.Code)
	}
	var body ErrorBody
	if err := json.Unmarshal(rec.Body.Bytes(), &body); err != nil {
		t.Fatal(err)
	}
	if body.Error.Code != "USER_NOT_FOUND" || body.Error.Message != "No user has id 999." {
		t.Errorf("body = %+v", body)
	}
}

// Covers REQ-001 AC-3, REQ-002 AC-3.
func TestHandlerRejectsNonIntegerID(t *testing.T) {
	for _, path := range []string{"/users/abc", "/users/1.5"} {
		rec := serve(t, path)
		if rec.Code != http.StatusBadRequest {
			t.Errorf("%s status = %d; want 400", path, rec.Code)
		}
		var body ErrorBody
		if err := json.Unmarshal(rec.Body.Bytes(), &body); err != nil || body.Error.Code != "INVALID_ID" {
			t.Errorf("%s body = %q", path, rec.Body.String())
		}
	}
}

// Covers REQ-001, REQ-002 (GET only).
func TestHandlerRejectsOtherMethods(t *testing.T) {
	h := Handler(NewSeedStore(), func(u User) any { return u })
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/users/1", nil))
	if rec.Code != http.StatusMethodNotAllowed {
		t.Errorf("status = %d; want 405", rec.Code)
	}
}
