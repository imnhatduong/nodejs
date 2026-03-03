var createError = require("http-errors");
var express = require("express");
var path = require("path");
var cookieParser = require("cookie-parser");
var logger = require("morgan");
var helmet = require("helmet");
var rateLimit = require("express-rate-limit");
var compression = require("compression");
var cors = require("cors");
var errorhandler = require("errorhandler");

var indexRouter = require("./routes/index");
var usersRouter = require("./routes/users");

var app = express();

// assumes NODE_ENV is set by the user
if (process.env.NODE_ENV === "development") {
  // only use in development
  app.use(errorhandler());
}

var dynamicCorsOptions = function (req, callback) {
  var corsOptions;
  if (req.path.startsWith("/users")) {
    console.log("Dynamic CORS options for /users:", req.path);

    // Access-Control-Allow-Origin: http://localhost:3000, Access-Control-Allow-Credentials: true, Vary: Origin
    corsOptions = {
      origin: "http://localhost:3000",
      credentials: true,
    };
  } else {
    // Access-Control-Allow-Origin: *
    corsOptions = { origin: "*" };
  }
  callback(null, corsOptions);
};

/**
 * ---------------------------------------------------
 * Security & Production Settings
 * ---------------------------------------------------
 */

// Disable Express fingerprinting
app.disable("x-powered-by");

// Trust reverse proxy (needed if behind Nginx/Load Balancer)
app.set("trust proxy", 1);

// Helmet security headers
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
      },
    },
  }),
);

// Rate limiting (basic global protection)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(limiter);

// Force HTTPS in production
if (app.get("env") === "production") {
  app.use((req, res, next) => {
    if (req.secure) return next();
    return res.redirect("https://" + req.headers.host + req.url);
  });
}

/**
 * ---------------------------------------------------
 * Custom Middleware
 * ---------------------------------------------------
 */

app.use((req, res, next) => {
  req.requestTime = Date.now();
  next();
});

app.use(cors(dynamicCorsOptions));

app.use(
  compression({
    threshold: "1kb",
    level: 6,
  }),
);

/**
 * ---------------------------------------------------
 * View Engine
 * ---------------------------------------------------
 */

app.set("views", path.join(__dirname, "views"));
app.set("view engine", "pug");

/**
 * ---------------------------------------------------
 * Core Middleware
 * ---------------------------------------------------
 */

// Use combined logging format in production
app.use(logger(app.get("env") === "production" ? "combined" : "dev"));

app.use(express.json({ limit: "10kb" })); // prevent large payload abuse
app.use(express.urlencoded({ extended: false, limit: "10kb" }));

app.use(cookieParser());

// Static files
app.use(express.static(path.join(__dirname, "public")));

/**
 * ---------------------------------------------------
 * Routes
 * ---------------------------------------------------
 */

app.use("/", indexRouter);
app.use("/users", usersRouter);

/**
 * ---------------------------------------------------
 * 404 Handler
 * ---------------------------------------------------
 */

app.use(function (req, res, next) {
  next(createError(404));
});

/**
 * ---------------------------------------------------
 * Error Handler
 * ---------------------------------------------------
 */

app.use(function (err, req, res, next) {
  res.locals.message = err.message;

  // Hide stack trace in production
  res.locals.error = app.get("env") === "development" ? err : {};

  res.status(err.status || 500);
  res.render("error");
});

module.exports = app;
