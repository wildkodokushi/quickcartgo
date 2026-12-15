package main

import (
	"net/http"
	"slices"
	"strconv"
)

type adminUser struct {
	User
	OrdersCount int64 `json:"ordersCount"`
}

var orderStatuses = []string{"new", "processing", "delivering", "done", "cancelled"}

func (s *Server) adminUsers(w http.ResponseWriter, r *http.Request) {
	rows, err := s.db.Query(r.Context(),
		`SELECT u.id, u.firstname, u.lastname, u.username, u.role, u.created_at, COUNT(o.id)
		 FROM users u
		 LEFT JOIN orders o ON o.user_id = u.id
		 GROUP BY u.id
		 ORDER BY u.id DESC
		 LIMIT 200`)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Не удалось загрузить пользователей")
		return
	}
	defer rows.Close()

	users := []adminUser{}
	for rows.Next() {
		var u adminUser
		if err := rows.Scan(&u.ID, &u.Firstname, &u.Lastname, &u.Username, &u.Role, &u.CreatedAt, &u.OrdersCount); err != nil {
			writeError(w, http.StatusInternalServerError, "Не удалось загрузить пользователей")
			return
		}
		users = append(users, u)
	}
	if err := rows.Err(); err != nil {
		writeError(w, http.StatusInternalServerError, "Не удалось загрузить пользователей")
		return
	}
	writeJSON(w, http.StatusOK, users)
}

func (s *Server) adminOrders(w http.ResponseWriter, r *http.Request) {
	orders, err := s.queryOrders(r.Context(), `ORDER BY created_at DESC LIMIT 100`)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Не удалось загрузить заказы")
		return
	}
	writeJSON(w, http.StatusOK, orders)
}

func (s *Server) adminSetStatus(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		writeError(w, http.StatusBadRequest, "Некорректный номер заказа")
		return
	}

	var in struct {
		Status string `json:"status"`
	}
	if !decodeJSON(w, r, &in) {
		return
	}
	if !slices.Contains(orderStatuses, in.Status) {
		writeError(w, http.StatusBadRequest, "Неизвестный статус")
		return
	}

	tag, err := s.db.Exec(r.Context(), `UPDATE orders SET status = $1 WHERE id = $2`, in.Status, id)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Не удалось обновить статус")
		return
	}
	if tag.RowsAffected() == 0 {
		writeError(w, http.StatusNotFound, "Заказ не найден")
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
