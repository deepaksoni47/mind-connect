
import mongoose from "mongoose";

const uri = "mongodb://127.0.0.1:27017/mindconnect-debug";

console.log(`Attempting to connect to ${uri}...`);

mongoose.connect(uri)
    .then(() => {
        console.log("Successfully connected to MongoDB using 127.0.0.1");
        process.exit(0);
    })
    .catch((err) => {
        console.error("Failed to connect:", err);
        process.exit(1);
    });
