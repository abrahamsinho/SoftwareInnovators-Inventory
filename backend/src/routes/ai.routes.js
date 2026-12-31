const router = require("express").Router();

const controller = require("../controllers/ai.controller");

const { protect } = require("../middlewares/auth.middleware");

const validate = require("../middlewares/validate.middleware");

/**
 * @swagger
 * tags:
 *   name: Inteligencia Artificial
 *   description: Conversación con Groq
 */

/**
 * @swagger
 * /ai/chat:
 *   post:
 *     tags: [Inteligencia Artificial]
 *     summary: Enviar mensaje al asistente
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [prototypeId, message]
 *             properties:
 *               prototypeId:
 *                 type: string
 *               message:
 *                 type: string
 *                 example: Quiero agregar un módulo de proveedores
 *               context:
 *                 type: string
 *                 description: Contexto inicial opcional del software de referencia; se usa solo para esta respuesta y no se agrega como mensaje de usuario al historial.
 *               image:
 *                 type: string
 *                 description: Imagen PNG de referencia como data URL para el modelo con visión.
 *     responses:
 *       200:
 *         description: Respuesta de la IA
 *       503:
 *         description: Groq no configurado
 */
router.post(
    "/chat",
    protect,
    validate(["prototypeId", "message"]),
    controller.chat
);

/**
 * @swagger
 * /ai/conversations/{prototypeId}:
 *   get:
 *     tags: [Inteligencia Artificial]
 *     summary: Consultar conversación
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: prototypeId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Conversación
 */
router.get(
    "/conversations/:prototypeId",
    protect,
    controller.getConversation
);

module.exports = router;