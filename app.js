const express = require("express");
const path = require("path");
const methodOverride = require('method-override');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');


const app = express();

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(methodOverride('_method'));
app.use(cookieParser());
// EJS Settings
const engine = require('ejs-mate');
app.engine('ejs', engine)
app.set("view engine", "ejs");  
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, '/public')))

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send("Internal Server Error");
});

module.exports = app;
