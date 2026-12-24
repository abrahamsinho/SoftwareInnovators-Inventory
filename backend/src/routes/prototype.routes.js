const router = require("express").Router();

const controller = require("../controllers/prototype.controller");

const { protect } = require("../middlewares/auth.middleware");

const validate = require("../middlewares/validate.middleware");

/**
 * @swagger
 * tags:
 *   name: Prototipos
 *   description: Gestión de prototipos
 */

/**
 * @swagger
 * /prototypes:
 *   get:
 *     tags: [Prototipos]
 *     summary: Listar mis prototipos
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Lista de prototipos
 *
 *   post:
 *     tags: [Prototipos]
 *     summary: Crear prototipo
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, systemType]
 *             properties:
 *               name:
 *                 type: string
 *                 example: Inventario de mi gimnasio
 *               systemType:
 *                 type: string
 *                 enum: [gym, store, other]
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: Prototipo creado
 */
router.route("/")
    .get(
        protect,
        controller.listMine
    )
    .post(
        protect,
        validate(["name", "systemType"]),
        controller.create
    );

/**
 * @swagger
 * /prototypes/{id}:
 *   get:
 *     tags: [Prototipos]
 *     summary: Consultar prototipo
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
 *         description: Prototipo encontrado
 *
 *   patch:
 *     tags: [Prototipos]
 *     summary: Actualizar prototipo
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
 *         description: Prototipo actualizado
 *
 *   delete:
 *     tags: [Prototipos]
 *     summary: Eliminar prototipo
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
 *         description: Prototipo eliminado
 */
router.route("/:id")
    .get(
        protect,
        controller.getOne
    )
    .patch(
        protect,
        controller.update
    )
    .delete(
        protect,
        controller.remove
    );

/**
 * @swagger
 * /prototypes/{id}/html:
 *   put:
 *     tags: [Prototipos]
 *     summary: Guardar HTML y crear una versión
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [html]
 *             properties:
 *               html:
 *                 type: string
 *               instruction:
 *                 type: string
 *     responses:
 *       200:
 *         description: HTML guardado
 */
router.put(
    "/:id/html",
    protect,
    validate(["html"]),
    controller.saveHtml
);


// Historial y restauración de versiones.
router.get(
    "/:id/versions",
    protect,
    controller.getVersions
);

router.post(
    "/:id/versions/:versionId/restore",
    protect,
    controller.restoreVersion
);

module.exports = router;