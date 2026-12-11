import express from "express"
import protectRoute from "../middleware/auth.middleware.js"
import { bookTickets, cancelBooking, getBookingById, viewMyBookings } from "../controller/booking.controller.js"

const router = express.Router()

router.post("/", protectRoute, bookTickets)
router.get("/my-bookings", protectRoute, viewMyBookings)
router.get("/:id", protectRoute, getBookingById)
router.patch("/:id/cancel", protectRoute, cancelBooking)

export default router