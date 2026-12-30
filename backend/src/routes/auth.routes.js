const router = require("express").Router();

const controller = require("../controllers/auth.controller");
const oauthController = require("../controllers/oauth.controller");

const { protect } = require("../middlewares/auth.middleware");

const validate = require("../middlewares/validate.middleware");

/**
 * @swagger
 * tags:
 *   name: Autenticación
 *   description: Registro, inicio y cierre de sesión
 */

/**
 * @swagger
 * /auth/register:
 *   post:
 *     tags: [Autenticación]
 *     summary: Registrar un usuario
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password]
 *             properties:
 *               name:
 *                 type: string
 *                 example: María Pérez
 *               email:
 *                 type: string
 *                 example: maria@email.com
 *               password:
 *                 type: string
 *                 example: ClaveSegura123
 *     responses:
 *       201:
 *         description: Usuario creado
 *       400:
 *         description: Datos inválidos
 */
router.post(
    "/register",
    validate(["name", "email", "password"]),
    controller.register
);

/**
 * @swagger
 * /auth/login:
 *   post:
 *     tags: [Autenticación]
 *     summary: Iniciar sesión
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 example: maria@email.com
 *               password:
 *                 type: string
 *                 example: ClaveSegura123
 *     responses:
 *       200:
 *         description: Sesión iniciada
 *       401:
 *         description: Credenciales incorrectas
 */
router.post(
    "/login",
    validate(["email", "password"]),
    controller.login
);

/**
 * @swagger
 * /auth/logout:
 *   post:
 *     tags: [Autenticación]
 *     summary: Cerrar sesión
 *     responses:
 *       200:
 *         description: Sesión cerrada
 */
router.post(
    "/logout",
    controller.logout
);

/**
 * @swagger
 * /auth/me:
 *   get:
 *     tags: [Autenticación]
 *     summary: Obtener usuario autenticado
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Usuario actual
 *       401:
 *         description: No autenticado
 */
router.get(
    "/me",
    protect,
    controller.me
);

router.get("/providers", oauthController.providers);
router.get("/google", oauthController.start("google"));
router.get("/google/callback", oauthController.callback("google"));
router.get("/microsoft", oauthController.start("microsoft"));
router.get("/microsoft/callback", oauthController.callback("microsoft"));

module.exports = router;