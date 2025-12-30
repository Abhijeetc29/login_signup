const express = require("express");
const Pool = require("./db_connection");

const app = express();

app.get("/test-db", async (req, res) => {
  try {
    const result = await Pool.query("SELECT NOW()");
    res.send(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.send("DB connection failed");
  }
});

app.listen(7777, () => {
  console.log("Server running on http://localhost:7777");
});
