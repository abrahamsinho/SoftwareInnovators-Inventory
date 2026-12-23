const mongoose = require("mongoose");

async function connectDatabase() {
    if (process.env.USE_MEMORY_DB === "true") {
        const { MongoMemoryServer } = require("mongodb-memory-server");
        const memoryServer = await MongoMemoryServer.create();

        await mongoose.connect(memoryServer.getUri());

        console.log("MongoDB temporal conectado correctamente");
        return;
    }

    if (!process.env.MONGODB_URI) {
        throw new Error(
            "Falta configurar MONGODB_URI en el archivo .env"
        );
    }

    mongoose.set("strictQuery", true);

    await mongoose.connect(process.env.MONGODB_URI);

    console.log("MongoDB conectado correctamente");
}

module.exports = connectDatabase;