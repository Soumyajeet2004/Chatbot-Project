const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });

        console.log('✅ MongoDB connected');

        // Drop the unwanted "email_1" index if it exists
        try {
            await mongoose.connection.db.collection("users").dropIndex("email_1");
            console.log("🗑️ Dropped bad index: email_1");
        } catch (err) {
            if (err.codeName === "IndexNotFound") {
                console.log("ℹ️ Index email_1 not found, nothing to drop");
            } else {
                console.error("⚠️ Error dropping index:", err.message);
            }
        }

    } catch (error) {
        console.error('❌ MongoDB connection error:', error.message);
        process.exit(1);
    }
};

module.exports = connectDB;
