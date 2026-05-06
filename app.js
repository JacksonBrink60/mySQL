const express = require("express");
const mysql = require("mysql2");

const app = express();
const PORT = 3000;

//eventually, we'll put this in its own file and
// creds will be stored in a .env file so they are not pushed to github
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "password",
    database: "igdb",
});

//connect to the db:
db.connect((err) => {
    if (err) {
        console.error("Database connection failed");
    } else {
        console.log("Connected to db");
    }
});

//create this as an endpoint so we can send the results to a client:
app.get("/api/games", (req, res) => {
    const { start = 0, count = 200 } = req.query;
    const limit = Math.min(count, 200); //makes sure they cannot ask for 10000000 records
    console.llog("hi");
    //what if start were "5;drop table games;"
    //const qu = `Select * from games Limit ${start}, ${limit}`; // DO NOT DO THIS!
    db.query(
        "Select * from games Limit ?,?",
        [parseInt(start), parseInt(limit)],
        (err, results) => {
            if (err) {
                console.error(err);
                res.status(500).json({ error: "Database Error" });
            } else {
                const response = {
                    start: start,
                    count: results.length,
                    results: results,
                };
                res.json(response);
            }
        },
    );
});

app.get("/api/search/:term", (req, res) => {
    const search = req.params.term.trim();
    const { start = 0, count = 200 } = req.query;
    const limit = Math.min(count, 200); //makes sure they cannot ask for 10000000 records
    //build in safeguards
    if (search.length < 4) {
        return res
            .status(400)
            .json({ error: "term must be more than 4 chars" });
    }
    const query =
        "select * from games where name like concat('%', ?, '%') or summary like concat('%', ?, '%') limit ?,?;";
    db.query(
        query,
        [search, search, parseInt(start), parseInt(limit)],
        (err, results) => {
            if (err) {
                console.error(err);
                res.status(500).json({ error: "Database Error" });
            } else {
                const response = {
                    start: start,
                    count: results.length,
                    results: results,
                };
                res.json(response);
            }
        },
    );
});

app.listen(PORT, () => {
    console.log(`Server listening at http://localhost:${PORT}`);
    console.log(`Try going to http://localhost:${PORT}/api/games`);
});
 