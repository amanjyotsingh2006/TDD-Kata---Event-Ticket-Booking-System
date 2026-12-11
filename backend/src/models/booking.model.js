import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        event: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Event",
            required: true
        },
        tickets: {
            type: Number,
            required: [true, "Ticket quantity is required"],
            min: [1, "At least one ticket must be booked"],
            validate: {
                validator: Number.isInteger,
                message: "Ticket must be a whole number"
            }
        },
        totalPrice: {
            type: Number,
            required: [true, "Total price is required"],
            min: 0
        },
        bookedAt: {
            type: Date,
            default: Date.now
        },
        status: {
            type: String,
            enum: ["confirmed", "cancelled"],
            default: "confirmed"
        }
    },
    {
        timestamps: true
    }
)

// for searching
bookingSchema.index({ user: 1, bookedAt: -1 });
bookingSchema.index({ event: 1 });

const Booking = mongoose.model("Booking", bookingSchema)
export default Booking;