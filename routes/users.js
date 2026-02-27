var express = require("express");
var router = express.Router();

/* GET users listing. */
router.get("/", function (req, res, next) {
  res.send("respond with a resource");
});

// Route path: /user/:userId/books/:bookId
// Route parameters: userId, bookId
router.get("/user/:userId/books/:bookId", (req, res) => {
  res.send(req.params);
});

router.post("/user", (req, res) => {
  res.send("Got a POST request");
});

router.put("/user", (req, res) => {
  res.send("Got a PUT request at /user");
});

router.delete("/user", (req, res) => {
  res.send("Got a DELETE request at /user");
});

// Route path: /user/going/:from-:to
// Route parameters: from, to
router.get("/user/going/:from-:to", (req, res) => {
  res.send(req.params);
});

// router.get("/user/:id", (req, res, next) => {
//   if (req.params.id === "0") {
//     return next("route");
//   }
//   res.send(`User ${req.params.id}`);
// });

router.get(
  "/user/:id",
  (req, res, next) => {
    // if the user ID is 0, skip to the next route
    if (req.params.id === "0") next("route");
    // otherwise pass the control to the next middleware function in this stack
    else next();
  },
  (req, res, next) => {
    // send a regular response
    res.send("regular");
  },
);

// handler for the /user/:id path, which sends a special response
router.get("/user/:id", (req, res, next) => {
  res.send("special");
});

// Route path: /example/c
// Route handlers: cb0, cb1, cb2
// Array of middleware functions to handle the route
const cb0 = function (req, res, next) {
  console.log("CB0");
  next();
};

const cb1 = function (req, res, next) {
  console.log("CB1");
  next();
};

const cb2 = function (req, res) {
  res.send("Hello from C!");
};

router.get("/user/example/c", [cb0, cb1, cb2]);

module.exports = router;
