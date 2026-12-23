const mongoose = require("mongoose");

const requestSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        prototype: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Prototype"
        },

        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true
        },

        phone: {
            type: String,
            default: ""
        },

        company: {
            type: String,
            default: ""
        },

        details: {
            type: String,
            required: true
        },

        budget: {
            type: String,
            default: ""
        },

        status: {
            type: String,
            enum: [
                "pending",
                "contacted",
                "in_progress",
                "accepted",
                "rejected",
                "closed"
            ],
            default: "pending"
        },

        adminNotes: {
            type: String,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "Request",
    requestSchema
);