import mongoose from "mongoose";
import dns from "node:dns/promises";

export default async function connectDB() {
  const allowStartWithoutDB = process.env.ALLOW_START_WITHOUT_DB === "true";

  try {
    // console.log(await dns.getServers());
    // [ '127.0.0.53' ]
    dns.setServers(["1.1.1.1"]);

    const uri = process.env.MONGO_CONNECTION_STRING ?? process.env.MONGO_URI;
    if (!uri) {
      throw new Error("Missing MongoDB connection string");
    }
    if (!uri.startsWith("mongodb://") && !uri.startsWith("mongodb+srv://")) {
      throw new Error(
        'Invalid MongoDB connection string. Expected prefix "mongodb://" or "mongodb+srv://".'
      );
    }

    const options: mongoose.ConnectOptions = {
      serverSelectionTimeoutMS: 10000, // fail fast if cannot connect
    };

    await mongoose.connect(uri, options);

    console.log("MongoDB connected ✅");
  } catch (error) {
    if (allowStartWithoutDB) {
      console.warn("MongoDB unavailable, continuing without DB connection.");
      console.warn(error);
      return;
    }
    console.error("MongoDB connection failed:", error);
    process.exit(1);
  }
}

// import mongoose from "mongoose";

