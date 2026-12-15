package main

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"math"
	"net/http"
	"sync"
	"time"
)

type CatalogProduct struct {
	ID                 int64   `json:"id"`
	Title              string  `json:"title"`
	Price              float64 `json:"price"`
	DiscountPercentage float64 `json:"discountPercentage"`
	Stock              int     `json:"stock"`
	Thumbnail          string  `json:"thumbnail"`
}

// UnitCents считается так же, как finalPrice() на фронтенде.
func (p CatalogProduct) UnitCents() int64 {
	return int64(math.Round(p.Price * (100 - p.DiscountPercentage)))
}

var errProductNotFound = errors.New("product not found")

type cacheEntry struct {
	product CatalogProduct
	expires time.Time
}

type Catalog struct {
	baseURL string
	client  *http.Client
	mu      sync.Mutex
	cache   map[int64]cacheEntry
}

func newCatalog(baseURL string) *Catalog {
	return &Catalog{
		baseURL: baseURL,
		client:  &http.Client{Timeout: 8 * time.Second},
		cache:   make(map[int64]cacheEntry),
	}
}

func (c *Catalog) Get(ctx context.Context, id int64) (CatalogProduct, error) {
	c.mu.Lock()
	entry, ok := c.cache[id]
	c.mu.Unlock()

	if ok && time.Now().Before(entry.expires) {
		return entry.product, nil
	}

	url := fmt.Sprintf("%s/products/%d?select=title,price,discountPercentage,stock,thumbnail", c.baseURL, id)
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)
	if err != nil {
		return CatalogProduct{}, err
	}

	res, err := c.client.Do(req)
	if err != nil {
		return CatalogProduct{}, err
	}
	defer res.Body.Close()

	if res.StatusCode == http.StatusNotFound {
		return CatalogProduct{}, errProductNotFound
	}
	if res.StatusCode != http.StatusOK {
		return CatalogProduct{}, fmt.Errorf("catalog responded with %d", res.StatusCode)
	}

	var p CatalogProduct
	if err := json.NewDecoder(res.Body).Decode(&p); err != nil {
		return CatalogProduct{}, err
	}

	c.mu.Lock()
	c.cache[id] = cacheEntry{product: p, expires: time.Now().Add(2 * time.Minute)}
	c.mu.Unlock()

	return p, nil
}
