const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/authMiddleware");
const { createReservation, getMyReservations, cancelReservation } = require("../controllers/reservationController");

router.post("/", protect, authorize("member"), createReservation);
router.get("/my", protect, authorize("member"), getMyReservations);
router.delete("/:id", protect, authorize("member"), cancelReservation);

module.exports = router;
