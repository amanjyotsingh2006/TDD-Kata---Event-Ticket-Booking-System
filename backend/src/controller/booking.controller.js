
import mongoose from "mongoose";
import Booking from "../models/booking.model.js";
import Event from "../models/event.model.js";


export const bookTickets = async (req, res) => {
    const session = await mongoose.startSession();

    try {
        const { eventId, tickets } = req.body;

        if (!eventId || !mongoose.isValidObjectId(eventId)) {
            return res.status(400).json({
                success: false,
                message: "Valid event ID is required"
            });
        }

        if (!Number.isInteger(tickets) || tickets < 1) {
            return res.status(400).json({
                success: false,
                message: "Tickets must be at least 1"
            });
        }

        let booking;

        await session.withTransaction(async () => {
            const existingEvent = await Event.findById(eventId).session(session);

            if (!existingEvent) {
                throw Object.assign(new Error("Event not found"), {
                    statusCode: 404
                });
            }

            if (existingEvent.date <= new Date()) {
                throw Object.assign(new Error("Cannot book past events"), {
                    statusCode: 400
                });
            }

            if (existingEvent.availableSeats < tickets) {
                throw Object.assign(new Error("Not enough seats available"), {
                    statusCode: 400
                });
            }

            const event = await Event.findOneAndUpdate(
                {
                    _id: eventId,
                    availableSeats: { $gte: tickets },
                    date: { $gt: new Date() }
                },
                {
                    $inc: { availableSeats: -tickets }
                },
                {
                    returnDocument: "after",
                    session
                }
            );

            if (!event) {
                throw Object.assign(new Error("Seats are no longer available"), {
                    statusCode: 409
                });
            }

            const totalPrice = event.ticketPrice * tickets;

            const createdBooking = await Booking.create(
                [{
                    user: req.user.id,
                    event: eventId,
                    tickets,
                    totalPrice,
                    status: "confirmed"
                }],
                { session }
            );

            booking = createdBooking[0];
        });

        return res.status(201).json({
            success: true,
            message: "Tickets booked successfully",
            data: booking
        });

    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message
        });
    } finally {
        await session.endSession();
    }
};


export const viewMyBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({
            user: req.user.id
        })
            .populate("event", "eventCode name venue date ticketPrice")
            .sort({ bookedAt: -1 });

        return res.status(200).json({
            success: true,
            count: bookings.length,
            data: bookings
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


export const getBookingById = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID"
            });
        }

        const booking = await Booking.findOne({
            _id: req.params.id,
            user: req.user.id
        }).populate("event", "eventCode name venue date ticketPrice");

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        return res.status(200).json({
            success: true,
            data: booking
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


export const cancelBooking = async (req, res) => {
    const session = await mongoose.startSession();

    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID"
            });
        }

        let cancelledBooking;

        await session.withTransaction(async () => {
            const booking = await Booking.findOne({
                _id: req.params.id,
                user: req.user.id
            }).session(session);

            if (!booking) {
                throw Object.assign(new Error("Booking not found"), {
                    statusCode: 404
                });
            }

            if (booking.status === "cancelled") {
                throw Object.assign(new Error("Booking is already cancelled"), {
                    statusCode: 400
                });
            }

            const event = await Event.findById(booking.event).session(session);

            if (!event) {
                throw Object.assign(new Error("Associated event not found"), {
                    statusCode: 404
                });
            }

            if (event.date <= new Date()) {
                throw Object.assign(new Error("Cannot cancel booking after event date"), {
                    statusCode: 400
                });
            }

            const result = await Booking.updateOne(
                {
                    _id: booking._id,
                    user: req.user.id,
                    status: "confirmed"
                },
                {
                    $set: { status: "cancelled" }
                },
                { session }
            );

            if (result.modifiedCount !== 1) {
                throw Object.assign(new Error("Booking could not be cancelled"), {
                    statusCode: 409
                });
            }

            await Event.updateOne(
                { _id: booking.event },
                {
                    $inc: { availableSeats: booking.tickets }
                },
                { session }
            );

            cancelledBooking = await Booking.findById(booking._id).session(session);
        });

        return res.status(200).json({
            success: true,
            message: "Booking cancelled successfully",
            data: cancelledBooking
        });

    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message
        });
    } finally {
        await session.endSession();
    }
};
