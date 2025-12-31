const { Pool } = require("pg");

const conn = new Pool({
    user: "postgres",
    host: "localhost",
    port: 5433,
    password: "1234"
    database: "user_details"
});


module.exports = conn;
