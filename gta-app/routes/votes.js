const express = require("express");
const router = express.Router();

const auth = require("../middlewares/auth");
const votesController = require("../controllers/votesController");

router.post("/:id/vote", auth, votesController.voteCar);

router.get("/:id/votes", votesController.getVotes);

module.exports = router;
