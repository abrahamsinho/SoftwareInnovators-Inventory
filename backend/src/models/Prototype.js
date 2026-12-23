const mongoose = require("mongoose");

const prototypeSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        name: {
            type: String,
            required: true,
            trim: true
        },

        systemType: {
            type: String,
            enum: ["gym", "store", "other"],
            required: true
        },

        description: {
            type: String,
            default: ""
        },

        status: {
            type: String,
            enum: ["draft", "ready", "submitted"],
            default: "draft"
        },

        currentHtml: {
            type: String,
            default: ""
        },

        requirements: [
            {
                type: String
            }
        ],

        versions: [
            {
                html: {
                    type: String,
                    required: true
                },

                instruction: {
                    type: String,
                    default: ""
                },

                createdAt: {
                    type: Date,
                    default: Date.now
                }
            }
        ]
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "Prototype",
    prototypeSchema
);