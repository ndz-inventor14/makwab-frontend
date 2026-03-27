  
 const ENV = "dev"; // "dev" ou "prod"

window.API_BASE_URL = ENV === "prod"
  ? "https://api.makwab.com"
  : "http://localhost:8080";
