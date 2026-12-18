package main

import (
	"errors"
	"io/fs"
	"log"
	"os"
	"strconv"
	"strings"
	"time"

	"github.com/joho/godotenv"
)

type Config struct {
	Addr           string
	DatabaseURL    string
	JWTSecret      []byte
	TokenTTL       time.Duration
	AllowedOrigins []string
	CatalogURL     string
	MinOrderCents  int64
	AdminUsername  string
	AdminPassword  string
}

func loadConfig() Config {
	if err := godotenv.Overload(); err != nil && !errors.Is(err, fs.ErrNotExist) {
		log.Fatalf("read .env: %v", err)
	}

	secret := os.Getenv("JWT_SECRET")

	if len(secret) < 16 {
		log.Fatal("JWT_SECRET must be set and be at least 16 characters long")
	}

	dbURL := os.Getenv("DATABASE_URL")
	if dbURL == "" {
		log.Fatal("DATABASE_URL must be set")
	}

	origins := strings.Split(env("ALLOWED_ORIGINS", "http://localhost:5173"), ",")
	for i := range origins {
		origins[i] = strings.TrimSpace(origins[i])
	}

	return Config{
		Addr:           env("ADDR", ":"+env("PORT", "8080")),
		DatabaseURL:    dbURL,
		JWTSecret:      []byte(secret),
		TokenTTL:       time.Duration(envInt("TOKEN_TTL_HOURS", 24*7)) * time.Hour,
		AllowedOrigins: origins,
		CatalogURL:     env("CATALOG_URL", "https://dummyjson.com"),
		MinOrderCents:  envInt("MIN_ORDER_SUM", 50) * 100,
		AdminUsername:  os.Getenv("ADMIN_USERNAME"),
		AdminPassword:  os.Getenv("ADMIN_PASSWORD"),
	}
}

func env(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}

func envInt(key string, fallback int64) int64 {
	v := os.Getenv(key)
	if v == "" {
		return fallback
	}
	n, err := strconv.ParseInt(v, 10, 64)
	if err != nil {
		log.Fatalf("%s must be an integer: %v", key, err)
	}
	return n
}
