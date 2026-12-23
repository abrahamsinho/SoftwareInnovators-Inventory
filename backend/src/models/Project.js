const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        slug: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        category: {
            type: String,
            enum: ["gym", "store", "other"],
            default: "other"
        },

        description: {
            type: String,
            required: true
        },

        features: [
            {
                type: String
            }
        ],

        githubUrl: {
            type: String,
            default: ""
        },

        demoUrl: {
            type: String,
            default: ""
        },

        screenshots: [
            {
                type: String
            }
        ],

        isPublished: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "Project",
    projectSchema
);