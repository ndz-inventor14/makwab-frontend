 // app.js
const ENV = "dev"; // "dev" ou "prod"

export const API_BASE_URL = ENV === "prod"
  ? "https://api.makwab.com"   // production
  : "http://localhost:8080";   // développement local (Spring Boot)

// pas besoin du export { API_BASE_URL } en plus
