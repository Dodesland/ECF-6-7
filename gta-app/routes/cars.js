const express = require("express");
const router = express.Router();

const carsController = require("../controllers/carsController");
const auth = require("../middlewares/auth");

router.get("/", carsController.getAllCars);
router.get("/trash", auth, carsController.getDeletedCars);
router.get("/:id", carsController.getCarById);

router.post("/", auth, carsController.createCar);
router.put("/:id", auth, carsController.updateCar);
router.delete("/:id", auth, carsController.deleteCar);
router.post("/:id/restore", auth, carsController.restoreCar);

module.exports = router;
