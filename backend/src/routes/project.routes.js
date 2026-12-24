const router = require("express").Router();

const controller = require("../controllers/project.controller");

const {
    protect,
    authorize,
    optionalAuth
} = require("../middlewares/auth.middleware");

const validate = require("../middlewares/validate.middleware");

/**
 * @swagger
 * tags:
 *   name: Proyectos
 *   description: Catálogo de sistemas desarrollados
 */

/**
 * @swagger
 * /projects:
 *   get:
 *     tags: [Proyectos]
 *     summary: Listar proyectos publicados
 *     responses:
 *       200:
 *         description: Lista de proyectos
 *
 *   post:
 *     tags: [Proyectos]
 *     summary: Crear proyecto
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       201:
 *         description: Proyecto creado
 */
router.get(
    "/",
    optionalAuth,
    controller.list
);

router.post(
    "/",
    protect,
    authorize("admin"),
    validate(["name", "slug", "description"]),
    controller.create
);

/**
 * @swagger
 * /projects/{id}:
 *   get:
 *     tags: [Proyectos]
 *     summary: Consultar proyecto
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Proyecto encontrado
 *
 *   patch:
 *     tags: [Proyectos]
 *     summary: Actualizar proyecto
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Proyecto actualizado
 *
 *   delete:
 *     tags: [Proyectos]
 *     summary: Eliminar proyecto
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Proyecto eliminado
 */
router.get(
    "/:id",
    optionalAuth,
    controller.getOne
);

router.patch(
    "/:id",
    protect,
    authorize("admin"),
    controller.update
);

router.delete(
    "/:id",
    protect,
    authorize("admin"),
    controller.remove
);

module.exports = router;