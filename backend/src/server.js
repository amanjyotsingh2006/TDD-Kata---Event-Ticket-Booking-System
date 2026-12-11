import "dotenv/config"

import app from "./app.js"
import connectDB from "./config/db.js"

const PORT = process.env.PORT || 8003

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server listening on port ${PORT}`)
        })
    } catch (error) {
        console.error("Error in starting the server: ", error.message)
        process.exit(1)
    }
}

startServer();