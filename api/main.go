package main

import (
	"carikost-api/config"
	"carikost-api/handlers"
	"fmt"
	"os"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

func main(){

	db := config.ConnectDB()
	defer db.Close()

	r := gin.Default()

	r.Use(cors.New(cors.Config{
		AllowOrigins: []string{"http://localhost:5173"},
		AllowMethods: []string{"GET", "POST", "PUT", "DELETE"},
		AllowHeaders: []string{"Content-Type", "Origin"},
		ExposeHeaders: []string{"Content-Length"},
	}))

	r.GET("/", handlers.GetData(db))
	r.POST("/compare", handlers.CalculationWP(db))
	r.GET("/:id", handlers.GetById(db))
	r.POST("/", handlers.InsertData(db))
	r.PUT("/:id", handlers.UpdateData(db))
	r.DELETE("/:id", handlers.DeleteData(db))

	port := os.Getenv("PORT")

	if port == "" {
		port = "8080"
	}

	err := r.Run(":"+port)

	if err != nil {
		fmt.Println("server gagal dijalankan")
	}
}