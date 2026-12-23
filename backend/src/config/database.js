const mongoose = require("mongoose");

async function connectDatabase() {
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