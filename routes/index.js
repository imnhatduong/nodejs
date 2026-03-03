var express = require("express");
var router = express.Router();

/* GET home page. */
router.get("/", function (req, res, next) {
  // Cookies that have not been signed
  console.log("Cookies: ", req.cookies);

  // Cookies that have been signed
  console.log("Signed Cookies: ", req.signedCookies);
  // let responseText = "Hello World!<br>";
  // responseText += `<small>Requested at: ${req.requestTime}</small>`;

  // res.sendStatus(404, "application/json", '{"error":"resource not found"}');

  // res.send(responseText);

  res.render("index", { title: "Express" });
});

module.exports = router;
