package handlers

import (
	"database/sql"
	"fmt"
	"math"
	"net/http"
	"sort"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
)

type SPKResult struct {
	Kost
	Score float64 `json:"score"`
}

type Response struct {
	Status string `json:"status"`
	Message string `json:"message"`
	Data any `json:"data"`
}

type Kost struct {
	Id int `json:"id"`
	KostName string `json:"kost_name"`
	Address string `json:"address"`
	Price int `json:"price"`
	Distance int `json:"distance"`
	Wide int `json:"wide"`
	Facility int `json:"facility"`
	Security int `json:"security"`
	CreatedAt *string `json:"created_at"`
	UpdatedAt *string `json:"updated_at"`
}

func InsertData(db *sql.DB) gin.HandlerFunc{
	return func(c *gin.Context){
		var kostRequest Kost

		err := c.ShouldBindJSON(&kostRequest)
		if err != nil {
			c.JSON(http.StatusBadRequest, &Response{
				Status: "bad-request",
				Message: "request invalid, please try again",
			})
			return
		}

		query := "INSERT INTO kost (kost_name, address, price, distance, wide, facility, security) VALUES (?, ?, ?, ?, ?, ?, ?)"
		executeQuery, err := db.Exec(query, kostRequest.KostName, kostRequest.Address, kostRequest.Price, kostRequest.Distance, kostRequest.Wide, kostRequest.Facility, kostRequest.Security)

		if err != nil {
			c.JSON(http.StatusInternalServerError, &Response{
				Status: "internal-server-error",
				Message: "failed exceute database (kost) query",
			})
			return
		}

		insertedId, err := executeQuery.LastInsertId()

		if insertedId == 0 || err != nil {
			c.JSON(http.StatusInternalServerError, &Response{
				Status: "internal-server-error",
				Message: "failed exceute database (kost) query",
			})
			return
		}

		now := time.Now().Format("2006-01-02 15:04:05")
		kostRequest.CreatedAt = &now
		kostRequest.UpdatedAt = &now
		kostRequest.Id = int(insertedId)

		c.JSON(http.StatusCreated, &Response{
			Status: "success",
			Message: "Data kost created successfully",
			Data: kostRequest,
		})
	}
}

func GetData(db *sql.DB) gin.HandlerFunc{
	return func(c *gin.Context){

		rows, err := db.Query("SELECT id, kost_name, address, price, distance, wide, facility, security, created_at, updated_at FROM kost")

		if err != nil {
			c.JSON(http.StatusInternalServerError, &Response{
				Status: "internal-server-error",
				Message: "failed fetch data from database",
			})
			return
		}
		defer rows.Close()

		var kosts []Kost = []Kost{}

		for rows.Next() {
			var k Kost
			err := rows.Scan(&k.Id, &k.KostName, &k.Address, &k.Price, &k.Distance, &k.Wide, &k.Facility, &k.Security, &k.CreatedAt, &k.UpdatedAt)
			if err != nil {
				c.JSON(http.StatusInternalServerError, &Response{
					Status: "internal-server-error",
					Message: "scan table has some issue",
				})
				return
			}
			kosts = append(kosts, k)
		}

		if err = rows.Err(); err != nil {
			c.JSON(http.StatusInternalServerError, &Response{
				Status: "internal-server-error",
				Message: "scan table has some issue",
			})
			return
		}

		c.JSON(http.StatusOK, &Response{
			Status: "success",
			Message: "success fetch all kosts data",
			Data: kosts,
		})

	}
}

func GetById(db *sql.DB) gin.HandlerFunc{
	return func(c *gin.Context){

		id := c.Param("id")

		var kost Kost = Kost{}

		err := db.QueryRow("SELECT id, kost_name, address, price, distance, wide, facility, security, created_at, updated_at FROM kost WHERE id = ?", id).Scan(&kost.Id, &kost.KostName, &kost.Address, &kost.Price, &kost.Distance, &kost.Wide, &kost.Facility, &kost.Security, &kost.CreatedAt, &kost.UpdatedAt)

		if err != nil {

			if err == sql.ErrNoRows{
				c.JSON(http.StatusNotFound, &Response{
					Status: "not-found",
					Message: fmt.Sprintf("data (kost) by id %s not found", id),
				})
				return
			}

			c.JSON(http.StatusInternalServerError, &Response{
				Status: "internal-server-error",
				Message: "failed fetch data from database",
			})
			return
		}

		c.JSON(http.StatusOK, &Response{
			Status: "success",
			Message: "success fetch kost data",
			Data: kost,
		})

	}
}

func UpdateData(db *sql.DB) gin.HandlerFunc{
	return func(c *gin.Context){
		
		id := c.Param("id")
		
		var kostRequest Kost

		err := c.ShouldBindJSON(&kostRequest)
		if err != nil {
			c.JSON(http.StatusBadRequest, &Response{
				Status: "bad-request",
				Message: "request is invalid",
			})
			return
		}
		
		query := `UPDATE kost SET kost_name = COALESCE(NULLIF(?, ''), kost_name), address = COALESCE(NULLIF(?, ''), address), price = COALESCE(NULLIF(?, 0), price), distance = COALESCE(NULLIF(?, 0), distance), wide = COALESCE(NULLIF(?, 0), wide), facility = COALESCE(NULLIF(?, 0), facility), security = COALESCE(NULLIF(?, 0), security),  updated_at = NOW() WHERE id = ?`
		execQuery, err := db.Exec(query, kostRequest.KostName, kostRequest.Address, kostRequest.Price, kostRequest.Distance, kostRequest.Wide, kostRequest.Facility, kostRequest.Security, id)

		if err != nil {
			c.JSON(http.StatusInternalServerError, &Response{
				Status: "internal-server-error",
				Message: "database execution have some issue!",
				Data: err.Error(),
			})
			return
		}

		affectedRow, err := execQuery.RowsAffected()

		if err != nil {
			c.JSON(http.StatusInternalServerError, &Response{
				Status: "internal-server-error",
				Message: err.Error(),
			})
			return
		}

		if affectedRow == 0 {
			c.JSON(http.StatusNotFound, &Response{
				Status: "not-found",
				Message: "the data is unsuccessfully edited",
			})
			return
		}

		now := time.Now().Format("2006-01-02 15:04:05")
		kostRequest.UpdatedAt = &now
		c.JSON(http.StatusOK, &Response{
			Status: "success",
			Message: "success update data",
			Data: kostRequest,
		})
	}
}

func DeleteData(db *sql.DB) gin.HandlerFunc{
	return func(c *gin.Context){
		id := c.Param("id")
		
		query := `DELETE FROM kost WHERE id = ?`
		execQuery, err := db.Exec(query, id)

		if err != nil {
			c.JSON(http.StatusInternalServerError, &Response{
				Status: "internal-server-error",
				Message: "failed delete from database, because issue in sql query",
			})
			return
		}

		affected, err := execQuery.RowsAffected()

		if err != nil {
			c.JSON(http.StatusInternalServerError, &Response{
				Status: "internal-server-error",
				Message: err.Error(),
			})
			return
		}
		
		if affected == 0 {
			c.JSON(http.StatusNotFound, &Response{
				Status: "not-found",
				Message: "failed delete from database, maybe data by id not found",
			})
			return
		}

		c.JSON(http.StatusOK, &Response{
			Status: "success",
			Message: "success delete data (kosts) from database",
		})
	}
}

func CalculationWP(db *sql.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		// 1. Ambil list ID dari request body (JSON)
		type ReqIds struct {
			IDs []int `json:"ids"`
		}

		var req ReqIds
		if err := c.ShouldBindJSON(&req); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"message": "Format request salah atau ID kosong"})
			return
		}

		if len(req.IDs) < 2 {
			c.JSON(http.StatusBadRequest, gin.H{"message": "Pilih minimal 2 kost buat dibandingin!"})
			return
		}

		// 2. Tarik data dari DB berdasarkan ID yang dipilih
		placeholders := make([]string, len(req.IDs))
		args := make([]interface{}, len(req.IDs))
		for i, id := range req.IDs {
			placeholders[i] = "?"
			args[i] = id
		}

		query := fmt.Sprintf(`
			SELECT id, kost_name, address, price, distance, wide, facility, security 
			FROM kost WHERE id IN (%s)`, 
			strings.Join(placeholders, ","))

		rows, err := db.Query(query, args...)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"message": "Gagal narik data dari database"})
			return
		}
		defer rows.Close()

		var kosts []Kost
		for rows.Next() {
			var k Kost
			if err := rows.Scan(&k.Id, &k.KostName, &k.Address, &k.Price, &k.Distance, &k.Wide, &k.Facility, &k.Security); err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"message": "Gagal scanning data"})
				return
			}
			kosts = append(kosts, k)
		}

		// Cek hasil rows.Err() buat mastiin iterasi lancar
		if err = rows.Err(); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"message": "Error pas iterasi data"})
			return
		}

		// 3. LOGIKA WEIGHTED PRODUCT (WP)
		// Bobot: Price(5), Distance(4), Facility(4), Security(3), Wide(2)
		weights := []float64{5, 4, 4, 3, 2}
		
		totalWeight := 0.0
		for _, w := range weights {
			totalWeight += w
		}

		// Perbaikan Bobot (Wj)
		// Karena di React lu udah set 5 = TERBAIK (Sangat Murah/Sangat Dekat),
		// maka semua kriteria sekarang dianggap BENEFIT (pangkat positif).
		normalizedWeights := make([]float64, len(weights))
		for i, w := range weights {
			normalizedWeights[i] = w / totalWeight
		}

		// 4. Hitung Vektor S tiap alternatif
		var results []SPKResult
		totalS := 0.0

		for _, k := range kosts {
			// Rumus S = (C1^w1) * (C2^w2) * (C3^w3) * (C4^w4) * (C5^w5)
			s := math.Pow(float64(k.Price), normalizedWeights[0]) *
				math.Pow(float64(k.Distance), normalizedWeights[1]) *
				math.Pow(float64(k.Facility), normalizedWeights[2]) *
				math.Pow(float64(k.Security), normalizedWeights[3]) *
				math.Pow(float64(k.Wide), normalizedWeights[4])

			results = append(results, SPKResult{Kost: k, Score: s})
			totalS += s
		}

		// 5. Hitung Vektor V (Ranking Akhir)
		for i := range results {
			// Normalisasi Vektor S jadi Vektor V (Total harus = 1)
			results[i].Score = results[i].Score / totalS
		}

		// 6. Sorting: Skor tertinggi nangkring di urutan pertama
		sort.Slice(results, func(i, j int) bool {
			return results[i].Score > results[j].Score
		})

		// 7. Kirim Response
		c.JSON(http.StatusOK, gin.H{
			"status":  "success",
			"message": "Ranking kost pake metode WP berhasil!",
			"data":    results,
		})
	}
}