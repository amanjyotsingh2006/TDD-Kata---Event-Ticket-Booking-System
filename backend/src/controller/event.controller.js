import Event from "../models/event.model.js"

export const addEvent = async (req, res) => {
    try {
        const { eventCode, name, venue, category, date, ticketPrice, availableSeats } = req.body

        if (!eventCode || !name || !venue || !category || !date || ticketPrice === undefined || availableSeats === undefined) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            })
        }

        const existingEvent = await Event.findOne({ eventCode: eventCode.toUpperCase() })

        if (existingEvent) {
            return res.status(409).json({
                success: false,
                message: "Event already exist"
            })
        }

        const event = await Event.create({
            eventCode,
            name,
            venue,
            category,
            date,
            ticketPrice,
            availableSeats
        })

        return res.status(201).json({
            success: true,
            message: "Event created Successfully",
            data: event
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}


export const viewEvent = async (req, res) => {
    try {
        const events = await Event.find().sort({ date: 1 });

        return res.status(200).json({
            success: true,
            count: events.length,
            data: events
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}


export const getUpcomingEvents = async (req, res) => {
    try {
        const events = await Event.find({
            date: { $gte: new Date() },
            availableSeats: { $gt: 0 },
        }).sort({ date: 1 });

        return res.status(200).json({
            success: true,
            count: events.length,
            data: events,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};


export const getEventById = async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found.",
            });
        }

        return res.status(200).json({
            success: true,
            data: event,
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: "Invalid event ID.",
        });
    }
};


export const searchEvents = async (req, res) => {
    try {
        const { keyword, category, venue } = req.query;

        const filter = {};

        if (keyword) {
            filter.$or = [
                { name: { $regex: keyword, $options: "i" } },
                { venue: { $regex: keyword, $options: "i" } },
                { eventCode: { $regex: keyword, $options: "i" } },
            ];
        }

        if (category) {
            filter.category = category.toLowerCase();
        }

        if (venue) {
            filter.venue = { $regex: venue, $options: "i" };
        }

        const events = await Event.find(filter).sort({ date: 1 });

        return res.status(200).json({
            success: true,
            count: events.length,
            data: events,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};


export const updateEvent = async (req, res) => {
    try {
        const allowedFields = ["name", "venue", "category", "date", "ticketPrice", "availableSeats"]

        const updates = {}

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid fields provided for update.",
            });
        }

        const event = await Event.findByIdAndUpdate(
            req.params.id,
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        )

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found"
            })
        }

        return res.status(200).json({
            success: true,
            message: "Event updated successfully",
            data: event
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}


export const deleteEvent = async (req, res) => {
    try {
        const event = await Event.findByIdAndDelete(req.params.id)

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found"
            })
        }

        return res.status(200).json({
            success: true,
            message: "Event deleted successfully"
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}


export const addSeats = async (req, res) => {
    try {
        const { seats } = req.body

        if(!Number.isInteger(seats) || seats <= 0) {
            return res.status(400).json({
                success: false,
                message: "Seats must be a positive integer"
            })
        }

        const event = await Event.findByIdAndUpdate(
            req.params.id,
            {$inc: {availableSeats: seats}},
            {new: true, runValidators: true}
        )

        if(!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found"
            })
        }

        return res.status(200).json({
            success: true,
            message: `${seats} seats added successfully`,
            data: event
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}