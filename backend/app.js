var createError = require("http-errors");
var express = require("express");
var path = require("path");
var cookieParser = require("cookie-parser");
var logger = require("morgan");
const { v4: uuidv4 } = require("uuid");

var indexRouter = require("./routes/index");
var apiRouter = require("./routes/api");
var usersRouter = require("./routes/users");

var app = express();

// 設定 views 資料夾和 pug
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "pug");

// middleware
app.use(logger("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());  // ✅ 保留一次就好
app.use(express.static(path.join(__dirname, "public")));

// ✅ 自動分配 user_id cookie
app.use((req, res, next) => {
  if (!req.cookies.user_id) {
    res.cookie("user_id", uuidv4(), { httpOnly: true });
  }
  next();
});

// routes
app.use("/", indexRouter);
app.use("/api", apiRouter);
app.use("/users", usersRouter);

// 捕捉 404
app.use(function (req, res, next) {
  next(createError(404));
});

// 錯誤處理
app.use(function (err, req, res, next) {
  res.locals.message = err.message;
  res.locals.error = req.app.get("env") === "development" ? err : {};
  res.status(err.status || 500);
  res.render("error");
});

module.exports = app;

