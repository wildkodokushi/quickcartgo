package main

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"strings"
	"sync"
	"time"
	"unicode"
	"unicode/utf8"
)

const maxOrderLines = 50

type contactDTO struct {
	Name  string `json:"name"`
	Phone string `json:"phone"`
}

type addressDTO struct {
	City      string   `json:"city"`
	Street    string   `json:"street"`
	Apartment string   `json:"apartment"`
	Floor     string   `json:"floor"`
	Entrance  string   `json:"entrance"`
	Intercom  string   `json:"intercom"`
	Comment   string   `json:"comment"`
	Lat       *float64 `json:"lat"`
	Lon       *float64 `json:"lon"`
}

type orderItemIn struct {
	ProductID int64 `json:"productId"`
	Quantity  int   `json:"quantity"`
}

type orderRequest struct {
	Items   []orderItemIn `json:"items"`
	Contact contactDTO    `json:"contact"`
	Address addressDTO    `json:"address"`
}

type orderItemOut struct {
	ProductID int64   `json:"productId"`
	Title     string  `json:"title"`
	Image     string  `json:"image"`
	Price     float64 `json:"price"`
	Quantity  int     `json:"quantity"`
}

type orderOut struct {
	ID         int64          `json:"id"`
	UserID     *int64         `json:"userId"`
	Status     string         `json:"status"`
	TotalPrice float64        `json:"totalPrice"`
	CreatedAt  time.Time      `json:"createdAt"`
	Contact    contactDTO     `json:"contact"`
	Address    addressDTO     `json:"address"`
	Items      []orderItemOut `json:"items"`
}

func countDigits(s string) int {
	n := 0
	for _, r := range s {
		if unicode.IsDigit(r) {
			n++
		}
	}
	return n
}

func clip(s string, max int) string {
	s = strings.TrimSpace(s)
	if utf8.RuneCountInString(s) <= max {
		return s
	}
	return string([]rune(s)[:max])
}

func (in *orderRequest) normalize() string {
	in.Contact.Name = clip(in.Contact.Name, 100)
	in.Contact.Phone = clip(in.Contact.Phone, 30)

	a := &in.Address
	a.City = clip(a.City, 100)
	a.Street = clip(a.Street, 200)
	a.Apartment = clip(a.Apartment, 20)
	a.Floor = clip(a.Floor, 20)
	a.Entrance = clip(a.Entrance, 20)
	a.Intercom = clip(a.Intercom, 20)
	a.Comment = clip(a.Comment, 300)

	switch {
	case len(in.Items) == 0:
		return "Корзина пуста"
	case len(in.Items) > maxOrderLines:
		return "Слишком много позиций в заказе"
	case in.Contact.Name == "":
		return "Укажите, как к вам обращаться"
	case countDigits(in.Contact.Phone) < 10 || countDigits(in.Contact.Phone) > 15:
		return "Укажите корректный телефон"
	case a.City == "" || a.Street == "":
		return "Укажите адрес доставки"
	}
	return ""
}

type orderLine struct {
	product CatalogProduct
	qty     int
	err     error
}

func (s *Server) resolveLines(ctx context.Context, items []orderItemIn) ([]orderLine, string) {
	merged := make(map[int64]int, len(items))
	order := make([]int64, 0, len(items))

	for _, it := range items {
		if it.ProductID <= 0 || it.Quantity <= 0 || it.Quantity > 99 {
			return nil, "Некорректная позиция в заказе"
		}
		if _, seen := merged[it.ProductID]; !seen {
			order = append(order, it.ProductID)
		}
		merged[it.ProductID] += it.Quantity
	}

	lines := make([]orderLine, len(order))

	var wg sync.WaitGroup
	sem := make(chan struct{}, 8)

	for i, id := range order {
		wg.Add(1)
		go func() {
			defer wg.Done()
			sem <- struct{}{}
			defer func() { <-sem }()

			p, err := s.catalog.Get(ctx, id)
			lines[i] = orderLine{product: p, qty: merged[id], err: err}
		}()
	}
	wg.Wait()

	for _, l := range lines {
		if errors.Is(l.err, errProductNotFound) {
			return nil, "Один из товаров больше недоступен"
		}
		if l.err != nil {
			return nil, "catalog"
		}
		if l.qty > l.product.Stock {
			return nil, fmt.Sprintf("Товара «%s» осталось только %d шт.", l.product.Title, l.product.Stock)
		}
	}
	return lines, ""
}

func (s *Server) createOrder(w http.ResponseWriter, r *http.Request) {
	var in orderRequest
	if !decodeJSON(w, r, &in) {
		return
	}

	if msg := in.normalize(); msg != "" {
		writeError(w, http.StatusBadRequest, msg)
		return
	}

	lines, msg := s.resolveLines(r.Context(), in.Items)
	if msg == "catalog" {
		writeError(w, http.StatusBadGateway, "Каталог временно недоступен, попробуйте позже")
		return
	}
	if msg != "" {
		writeError(w, http.StatusUnprocessableEntity, msg)
		return
	}

	var totalCents int64
	for _, l := range lines {
		totalCents += l.product.UnitCents() * int64(l.qty)
	}
	if totalCents < s.cfg.MinOrderCents {
		writeError(w, http.StatusUnprocessableEntity,
			fmt.Sprintf("Минимальная сумма заказа $%d", s.cfg.MinOrderCents/100))
		return
	}

	var userID *int64
	if info, ok := authFrom(r.Context()); ok {
		userID = &info.UserID
	}

	tx, err := s.db.Begin(r.Context())
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Не удалось оформить заказ")
		return
	}
	defer tx.Rollback(r.Context())

	out := orderOut{
		UserID:     userID,
		Status:     "new",
		TotalPrice: float64(totalCents) / 100,
		Contact:    in.Contact,
		Address:    in.Address,
		Items:      make([]orderItemOut, 0, len(lines)),
	}
	a := in.Address

	err = tx.QueryRow(r.Context(),
		`INSERT INTO orders
		   (user_id, total_cents, contact_name, contact_phone, city, street,
		    apartment, floor, entrance, intercom, comment, lat, lon)
		 VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
		 RETURNING id, created_at`,
		userID, totalCents, in.Contact.Name, in.Contact.Phone, a.City, a.Street,
		a.Apartment, a.Floor, a.Entrance, a.Intercom, a.Comment, a.Lat, a.Lon,
	).Scan(&out.ID, &out.CreatedAt)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Не удалось оформить заказ")
		return
	}

	for _, l := range lines {
		_, err = tx.Exec(r.Context(),
			`INSERT INTO order_items (order_id, product_id, title, image, price_cents, quantity)
			 VALUES ($1,$2,$3,$4,$5,$6)`,
			out.ID, l.product.ID, l.product.Title, l.product.Thumbnail, l.product.UnitCents(), l.qty,
		)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "Не удалось оформить заказ")
			return
		}
		out.Items = append(out.Items, orderItemOut{
			ProductID: l.product.ID,
			Title:     l.product.Title,
			Image:     l.product.Thumbnail,
			Price:     float64(l.product.UnitCents()) / 100,
			Quantity:  l.qty,
		})
	}

	if err := tx.Commit(r.Context()); err != nil {
		writeError(w, http.StatusInternalServerError, "Не удалось оформить заказ")
		return
	}

	writeJSON(w, http.StatusCreated, out)
}

func (s *Server) myOrders(w http.ResponseWriter, r *http.Request) {
	info, _ := authFrom(r.Context())

	orders, err := s.queryOrders(r.Context(),
		`WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50`, info.UserID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Не удалось загрузить заказы")
		return
	}
	writeJSON(w, http.StatusOK, orders)
}

func (s *Server) queryOrders(ctx context.Context, tail string, args ...any) ([]orderOut, error) {
	rows, err := s.db.Query(ctx,
		`SELECT id, user_id, status, total_cents, created_at, contact_name, contact_phone,
		        city, street, apartment, floor, entrance, intercom, comment, lat, lon
		 FROM orders `+tail, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	orders := []orderOut{}
	index := map[int64]int{}
	ids := []int64{}

	for rows.Next() {
		var (
			o     orderOut
			cents int64
		)
		a := &o.Address
		if err := rows.Scan(&o.ID, &o.UserID, &o.Status, &cents, &o.CreatedAt,
			&o.Contact.Name, &o.Contact.Phone,
			&a.City, &a.Street, &a.Apartment, &a.Floor, &a.Entrance, &a.Intercom, &a.Comment,
			&a.Lat, &a.Lon); err != nil {
			return nil, err
		}
		o.TotalPrice = float64(cents) / 100
		o.Items = []orderItemOut{}

		index[o.ID] = len(orders)
		ids = append(ids, o.ID)
		orders = append(orders, o)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	if len(ids) == 0 {
		return orders, nil
	}

	itemRows, err := s.db.Query(ctx,
		`SELECT order_id, product_id, title, image, price_cents, quantity
		 FROM order_items WHERE order_id = ANY($1) ORDER BY id`, ids)
	if err != nil {
		return nil, err
	}
	defer itemRows.Close()

	for itemRows.Next() {
		var (
			orderID int64
			it      orderItemOut
			cents   int64
		)
		if err := itemRows.Scan(&orderID, &it.ProductID, &it.Title, &it.Image, &cents, &it.Quantity); err != nil {
			return nil, err
		}
		it.Price = float64(cents) / 100

		i := index[orderID]
		orders[i].Items = append(orders[i].Items, it)
	}
	return orders, itemRows.Err()
}
