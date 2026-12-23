const Request = require("../models/Request");
const Prototype = require("../models/Prototype");
const asyncHandler = require("../utils/asyncHandler");

// Crear solicitud
exports.create = asyncHandler(async (req, res) => {

    const {
        prototype,
        name,
        email,
        phone,
        company,
        details,
        budget
    } = req.body;

    // Verificar propiedad del prototipo
    if (prototype) {

        const owned = await Prototype.findOne({
            _id: prototype,
            user: req.user._id
        });

        if (!owned) {
            res.status(404);
            throw new Error(
                "El prototipo indicado no existe"
            );
        }

        owned.status = "submitted";

        await owned.save();
    }

    const request = await Request.create({

        user: req.user._id,

        prototype,

        name,

        email,

        phone,

        company,

        details,

        budget
    });

    res.status(201).json({
        success: true,
        data: { request }
    });
});

// Listar solicitudes
exports.list = asyncHandler(async (req, res) => {

    const filter =
        req.user.role === "admin"
            ? {}
            : {
                user: req.user._id
            };

    const requests = await Request.find(filter)

        .populate("user", "name email")

        .populate(
            "prototype",
            "name systemType status"
        )

        .sort({ createdAt: -1 });

    res.json({
        success: true,
        results: requests.length,
        data: { requests }
    });
});

// Actualizar solicitud
exports.update = asyncHandler(async (req, res) => {

    const allowed = [
        "status",
        "adminNotes"
    ];

    const updates = {};

    allowed.forEach((key) => {

        if (req.body[key] !== undefined) {
            updates[key] = req.body[key];
        }
    });

    const request = await Request.findByIdAndUpdate(
        req.params.id,
        updates,
        {
            new: true,
            runValidators: true
        }
    );

    if (!request) {
        res.status(404);
        throw new Error("Solicitud no encontrada");
    }

    res.json({
        success: true,
        data: { request }
    });
});