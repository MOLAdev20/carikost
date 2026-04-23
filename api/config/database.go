package config

import (
	"database/sql"
	"fmt"
	"log"
	"os"

	_ "github.com/go-sql-driver/mysql"
	"github.com/joho/godotenv"
)

func ConnectDB() *sql.DB {

	err := godotenv.Load()

	if err != nil {
		log.Println("cannot find .env file, switch to system environment variables")
	}

	hostDb := validateEnv("DB_HOST")
	userDb := validateEnv("DB_USER")
	passDb := os.Getenv("DB_PASS")
	nameDb := validateEnv("DB_NAME")
	portDb := validateEnv("DB_PORT")

	dsn := fmt.Sprintf("%s:%s@tcp(%s:%s)/%s", userDb, passDb, hostDb, portDb, nameDb)
	db, err := sql.Open("mysql", dsn)

	if err != nil {
		log.Fatal(err)
	}
	
	err = db.Ping()
	if err != nil {
		log.Fatal(err)
	}

	fmt.Print("🗄️ Koneksi DB berhasil")

	return db
}

func validateEnv(key string) string {
	val := os.Getenv(key)

	if val == "" {
		log.Fatalf("Env %s is required", key)
	}

	return val
}