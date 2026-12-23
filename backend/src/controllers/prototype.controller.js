const Prototype = require("../models/Prototype");
const asyncHandler = require("../utils/asyncHandler");

// Crear prototipo
exports.create = asyncHandler(async (req, res) => {

    const {
        name,
        systemType,
        description
    } = req.body;

    const prototype = await Prototype.create({

        user: req.user._id,

        name,

        systemType,

        description
    });

    res.status(201).json({
        success: true,
        data: { prototype }
    });
});

// Listar mis prototipos
exports.listMine = asyncHandler(async (req, res) => {

    const prototypes = await Prototype.find({
        user: req.user._id
    }).sort({ updatedAt: -1 });

    res.json({
        success: true,
        results: prototypes.length,
        data: { prototypes }
    });
});

// Consultar prototipo
exports.getOne = asyncHandler(async (req, res) => {

    const filter =
        req.user.role === "admin"
            ? { _id: req.params.id }
            : {
                _id: req.params.id,
                user: req.user._id
            };

    const prototype = await Prototype.findOne(filter);

    if (!prototype) {
        res.status(404);
        throw new Error("Prototipo no encontrado");
    }

    res.json({
        success: true,
        data: { prototype }
    });
});

// Actualizar información del prototipo
exports.update = asyncHandler(async (req, res) => {

    const allowed = [
        "name",
        "description",
        "requirements",
        "status"
    ];

    const updates = {};

    allowed.forEach((key) => {
        if (req.body[key] !== undefined) {
            updates[key] = req.body[key];
        }
    });

    const filter =
        req.user.role === "admin"
            ? { _id: req.params.id }
            : {
                _id: req.params.id,
                user: req.user._id
            };

    const prototype = await Prototype.findOneAndUpdate(
        filter,
        updates,
        {
            new: true,
            runValidators: true
        }
    );

    if (!prototype) {
        res.status(404);
        throw new Error("Prototipo no encontrado");
    }

    res.json({
        success: true,
        data: { prototype }
    });
});

// Guardar HTML y crear una nueva versión
exports.saveHtml = asyncHandler(async (req, res) => {

    const {
        html,
        instruction = ""
    } = req.body;

    if (
        typeof html !== "string" ||
        html.length > 500000
    ) {
        res.status(400);

        throw new Error(
            "El HTML debe ser texto y no superar 500 KB"
        );
    }

    const filter =
        req.user.role === "admin"
            ? { _id: req.params.id }
            : {
                _id: req.params.id,
                user: req.user._id
            };

    const prototype = await Prototype.findOne(filter);

    if (!prototype) {
        res.status(404);
        throw new Error("Prototipo no encontrado");
    }

    prototype.currentHtml = html;

    prototype.versions.push({
        html,
        instruction
    });

    await prototype.save();

    res.json({
        success: true,
        data: { prototype }
    });
});

// Eliminar prototipo
exports.remove = asyncHandler(async (req, res) => {

    const filter =
        req.user.role === "admin"
            ? { _id: req.params.id }
            : {
                _id: req.params.id,
                user: req.user._id
            };

    const prototype = await Prototype.findOneAndDelete(
        filter
    );

    if (!prototype) {
        res.status(404);
        throw new Error("Prototipo no encontrado");
    }

    res.json({
        success: true,
        message: "Prototipo eliminado"
    });
});