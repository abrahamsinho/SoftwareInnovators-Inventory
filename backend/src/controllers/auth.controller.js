const jwt = require("jsonwebtoken");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

function createToken(userId) {

    return jwt.sign(
        { id: userId },
        process.env.JWT_SECRET,
        {
            expiresIn:
                process.env.JWT_EXPIRES_IN || "1d"
        }
    );
}

function setTokenCookie(res, token) {

    res.cookie(
        process.env.COOKIE_NAME || "sii_token",
        token,
        {
            httpOnly: true,

            secure:
                process.env.NODE_ENV === "production",

            sameSite:
                process.env.NODE_ENV === "production"
                    ? "none"
                    : "lax",

            maxAge: 24 * 60 * 60 * 1000
        }
    );
}

exports.register = asyncHandler(async (req, res) => {

    const { name, email, password } = req.body;

    if (password.length < 8) {

        res.status(400);

        throw new Error(
            "La contraseña debe tener al menos 8 caracteres"
        );
    }

    const exists = await User.findOne({
        email: email.toLowerCase()
    });

    if (exists) {

        res.status(409);

        throw new Error(
            "El correo ya está registrado"
        );
    }

    const user = await User.create({
        name,
        email,
        password,
        role: "user"
    });

    const token = createToken(user._id);

    setTokenCookie(res, token);

    res.status(201).json({

        success: true,

        message: "Usuario registrado correctamente",

        data: {
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        }
    });
});

exports.login = asyncHandler(async (req, res) => {

    const { email, password } = req.body;

    const user = await User.findOne({
        email: email.toLowerCase()
    }).select("+password");

    if (
        !user ||
        !(await user.comparePassword(password)) ||
        !user.isActive
    ) {

        res.status(401);

        throw new Error(
            "Correo o contraseña incorrectos"
        );
    }

    setTokenCookie(
        res,
        createToken(user._id)
    );

    res.json({

        success: true,

        message: "Sesión iniciada",

        data: {
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        }
    });
});

exports.logout = asyncHandler(async (req, res) => {

    res.clearCookie(
        process.env.COOKIE_NAME || "sii_token",
        {
            httpOnly: true,

            secure:
                process.env.NODE_ENV === "production",

            sameSite:
                process.env.NODE_ENV === "production"
                    ? "none"
                    : "lax"
        }
    );

    res.json({
        success: true,
        message: "Sesión cerrada"
    });
});

exports.me = asyncHandler(async (req, res) => {

    res.json({
        success: true,
        data: {
            user: req.user
        }
    });
});