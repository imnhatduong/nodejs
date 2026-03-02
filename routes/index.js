var express = require("express");
var router = express.Router();

/* GET home page. */
router.get("/", function (req, res, next) {
  // let responseText = "Hello World!<br>";
  // responseText += `<small>Requested at: ${req.requestTime}</small>`;

  // res.sendStatus(404, "application/json", '{"error":"resource not found"}');

  // res.send(responseText);

  res.render("index", { title: "Express" });
});

module.exports = router;
