package main

import (
	"context"
	"errors"
	"net/http"
	"regexp"
	"strconv"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/golang-jwt/jwt/v5"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"golang.org/x/crypto/bcrypt"
)

type User struct {
	ID        int64     `json:"id"`
	Firstname string    `json:"firstname"`
	Lastname  string    `json:"lastname"`
	Username  string    `json:"username"`
	Role      string    `json:"role"`
	CreatedAt time.Time `json:"createdAt"`
}

type authResponse struct {
	User        User   `json:"user"`
	AccessToken string `json:"accessToken"`
}

type claims struct {
	Role string `json:"role"`
	jwt.RegisteredClaims
}

type authInfo struct {
	UserID int64
	Role   string
}

type ctxKey struct{}

var usernameRe = regexp.MustCompile(`^[A-Za-z0-9_.-]{3,50}$`)

func (s *Server) issueToken(u User) (string, error) {
	now := time.Now()
	c := claims{
		Role: u.Role,
		RegisteredClaims: jwt.RegisteredClaims{
			Subject:   strconv.FormatInt(u.ID, 10),
			IssuedAt:  jwt.NewNumericDate(now),
			ExpiresAt: jwt.NewNumericDate(now.Add(s.cfg.TokenTTL)),
		},
	}
	return jwt.NewWithClaims(jwt.SigningMethodHS256, c).SignedString(s.cfg.JWTSecret)
}

func (s *Server) parseToken(raw string) (authInfo, error) {
	var c claims
	token, err := jwt.ParseWithClaims(raw, &c, func(*jwt.Token) (any, error) {
		return s.cfg.JWTSecret, nil
	}, jwt.WithValidMethods([]string{"HS256"}))
	if err != nil || !token.Valid {
		return authInfo{}, errors.New("invalid token")
	}

	id, err := strconv.ParseInt(c.Subject, 10, 64)
	if err != nil {
		return authInfo{}, errors.New("invalid subject")
	}
	return authInfo{UserID: id, Role: c.Role}, nil
}

func authFrom(ctx context.Context) (authInfo, bool) {
	info, ok := ctx.Value(ctxKey{}).(authInfo)
	return info, ok
}

// required=false: гость проходит дальше, а невалидный токен просто игнорируется.
func (s *Server) auth(required bool, next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		header := r.Header.Get("Authorization")
		raw, found := strings.CutPrefix(header, "Bearer ")

		if found {
			if info, err := s.parseToken(raw); err == nil {
				r = r.WithContext(context.WithValue(r.Context(), ctxKey{}, info))
				next(w, r)
				return
			}
		}

		if required {
			writeError(w, http.StatusUnauthorized, "Требуется авторизация")
			return
		}
		next(w, r)
	}
}

func (s *Server) adminOnly(next http.HandlerFunc) http.HandlerFunc {
	return s.auth(true, func(w http.ResponseWriter, r *http.Request) {
		info, _ := authFrom(r.Context())
		if info.Role != "admin" {
			writeError(w, http.StatusForbidden, "Недостаточно прав")
			return
		}
		next(w, r)
	})
}

type registerRequest struct {
	Firstname string `json:"firstname"`
	Lastname  string `json:"lastname"`
	Username  string `json:"username"`
	Password  string `json:"password"`
}

func (s *Server) register(w http.ResponseWriter, r *http.Request) {
	var in registerRequest
	if !decodeJSON(w, r, &in) {
		return
	}

	in.Firstname = strings.TrimSpace(in.Firstname)
	in.Lastname = strings.TrimSpace(in.Lastname)
	in.Username = strings.TrimSpace(in.Username)

	switch {
	case in.Firstname == "" || in.Lastname == "":
		writeError(w, http.StatusBadRequest, "Укажите имя и фамилию")
		return
	case utf8.RuneCountInString(in.Firstname) > 50 || utf8.RuneCountInString(in.Lastname) > 50:
		writeError(w, http.StatusBadRequest, "Имя и фамилия не длиннее 50 символов")
		return
	case !usernameRe.MatchString(in.Username):
		writeError(w, http.StatusBadRequest, "Логин: 3–50 символов, латиница, цифры, точка, дефис и подчёркивание")
		return
	case len(in.Password) < 6:
		writeError(w, http.StatusBadRequest, "Пароль должен быть не короче 6 символов")
		return
	case len(in.Password) > 72:
		writeError(w, http.StatusBadRequest, "Пароль слишком длинный")
		return
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(in.Password), bcrypt.DefaultCost)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Не удалось создать пользователя")
		return
	}

	u := User{Firstname: in.Firstname, Lastname: in.Lastname, Username: in.Username}
	err = s.db.QueryRow(r.Context(),
		`INSERT INTO users (firstname, lastname, username, password_hash)
		 VALUES ($1, $2, $3, $4)
		 RETURNING id, role, created_at`,
		u.Firstname, u.Lastname, u.Username, string(hash),
	).Scan(&u.ID, &u.Role, &u.CreatedAt)

	if err != nil {
		var pgErr *pgconn.PgError
		if errors.As(err, &pgErr) && pgErr.Code == "23505" {
			writeError(w, http.StatusConflict, "Этот логин уже занят")
			return
		}
		writeError(w, http.StatusInternalServerError, "Не удалось создать пользователя")
		return
	}

	s.respondWithToken(w, http.StatusCreated, u)
}

type loginRequest struct {
	Username string `json:"username"`
	Password string `json:"password"`
}

func (s *Server) login(w http.ResponseWriter, r *http.Request) {
	var in loginRequest
	if !decodeJSON(w, r, &in) {
		return
	}

	var (
		u    User
		hash string
	)
	err := s.db.QueryRow(r.Context(),
		`SELECT id, firstname, lastname, username, role, created_at, password_hash
		 FROM users WHERE lower(username) = lower($1)`,
		strings.TrimSpace(in.Username),
	).Scan(&u.ID, &u.Firstname, &u.Lastname, &u.Username, &u.Role, &u.CreatedAt, &hash)

	if errors.Is(err, pgx.ErrNoRows) || (err == nil && bcrypt.CompareHashAndPassword([]byte(hash), []byte(in.Password)) != nil) {
		writeError(w, http.StatusUnauthorized, "Неверный логин или пароль")
		return
	}
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Ошибка сервера")
		return
	}

	s.respondWithToken(w, http.StatusOK, u)
}

func (s *Server) respondWithToken(w http.ResponseWriter, status int, u User) {
	token, err := s.issueToken(u)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Не удалось выдать токен")
		return
	}
	writeJSON(w, status, authResponse{User: u, AccessToken: token})
}

func (s *Server) me(w http.ResponseWriter, r *http.Request) {
	info, _ := authFrom(r.Context())

	var u User
	err := s.db.QueryRow(r.Context(),
		`SELECT id, firstname, lastname, username, role, created_at FROM users WHERE id = $1`,
		info.UserID,
	).Scan(&u.ID, &u.Firstname, &u.Lastname, &u.Username, &u.Role, &u.CreatedAt)

	if errors.Is(err, pgx.ErrNoRows) {
		writeError(w, http.StatusUnauthorized, "Пользователь не найден")
		return
	}
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Ошибка сервера")
		return
	}
	writeJSON(w, http.StatusOK, u)
}
