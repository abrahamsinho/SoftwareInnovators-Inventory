const Project = require("../models/Project");
const asyncHandler = require("../utils/asyncHandler");

// Obtener proyectos
exports.list = asyncHandler(async (req, res) => {

    const filter =
        req.user?.role === "admin"
            ? {}
            : { isPublished: true };

    const projects = await Project.find(filter)
        .sort({ createdAt: -1 });

    res.json({
        success: true,
        results: projects.length,
        data: { projects }
    });
});

// Obtener proyecto por ID
exports.getOne = asyncHandler(async (req, res) => {

    const project = await Project.findOne({
        _id: req.params.id,
        ...(req.user?.role === "admin"
            ? {}
            : { isPublished: true })
    });

    if (!project) {
        res.status(404);
        throw new Error("Proyecto no encontrado");
    }

    res.json({
        success: true,
        data: { project }
    });
});

// Crear proyecto
exports.create = asyncHandler(async (req, res) => {

    const project = await Project.create(req.body);

    res.status(201).json({
        success: true,
        data: { project }
    });
});

// Actualizar proyecto
exports.update = asyncHandler(async (req, res) => {

    const project = await Project.findByIdAndUpdate(
        req.params.id,
        req.body,
        {
            new: true,
            runValidators: true
        }
    );

    if (!project) {
        res.status(404);
        throw new Error("Proyecto no encontrado");
    }

    res.json({
        success: true,
        data: { project }
    });
});

// Eliminar proyecto
exports.remove = asyncHandler(async (req, res) => {

    const project = await Project.findByIdAndDelete(
        req.params.id
    );

    if (!project) {
        res.status(404);
        throw new Error("Proyecto no encontrado");
    }

    res.json({
        success: true,
        message: "Proyecto eliminado"
    });
});