const router = require("express").Router();

const controller = require("../controllers/request.controller");

const {
    protect,
    authorize
} = require("../middlewares/auth.middleware");

const validate = require("../middlewares/validate.middleware");

/**
 * @swagger
 * tags:
 *   name: Solicitudes
 *   description: Solicitudes comerciales de clientes
 */

/**
 * @swagger
 * /requests:
 *   get:
 *     tags: [Solicitudes]
 *     summary: Listar solicitudes
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Lista de solicitudes
 *
 *   post:
 *     tags: [Solicitudes]
 *     summary: Enviar solicitud
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, details]
 *             properties:
 *               prototype:
 *                 type: string
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               phone:
 *                 type: string
 *               company:
 *                 type: string
 *               details:
 *                 type: string
 *               budget:
 *                 type: string
 *     responses:
 *       201:
 *         description: Solicitud enviada
 */
router.route("/")
    .get(
        protect,
        controller.list
    )
    .post(
        protect,
        validate(["name", "email", "details"]),
        controller.create
    );

/**
 * @swagger
 * /requests/{id}:
 *   patch:
 *     tags: [Solicitudes]
 *     summary: Gestionar solicitud (administrador)
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [pending, contacted, in_progress, accepted, rejected, closed]
 *               adminNotes:
 *                 type: string
 *     responses:
 *       200:
 *         description: Solicitud actualizada
 */
router.patch(
    "/:id",
    protect,
    authorize("admin"),
    controller.update
);

module.exports = router;