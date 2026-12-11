// add, view, search, event:id, delete:id
import express from "express";
import isAdmin from "../middleware/admin.middleware.js";
import protectRoute from "../middleware/auth.middleware.js";
import { addEvent, addSeats, deleteEvent, getEventById, getUpcomingEvents, searchEvents, updateEvent, viewEvent } from "../controller/event.controller.js";

const router = express.Router();

router.get("/", protectRoute, viewEvent);
router.get("/upcoming", getUpcomingEvents);
router.get("/search", searchEvents);
router.get("/:id", getEventById);


router.post("/", protectRoute, isAdmin, addEvent)
router.put("/:id", protectRoute, isAdmin, updateEvent)
router.delete("/:id", protectRoute, isAdmin, deleteEvent)
router.patch("/:id/seats", protectRoute, isAdmin, addSeats)

export default router