const jwt = require("jsonwebtoken");
const User = require("../models/User");

async function protect(req, res, next) {
    try {
        const cookieName =
            process.env.COOKIE_NAME || "sii_token";

        const token =
            req.cookies?.[cookieName] ||
            (req.headers.authorization?.startsWith("Bearer ")
                ? req.headers.authorization.split(" ")[1]
                : null);

        if (!token) {
            res.status(401);
            throw new Error("Debes iniciar sesión");
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        const user = await User.findById(
            decoded.id
        ).select("-password");

        if (!user || !user.isActive) {
            res.status(401);
            throw new Error(
                "La cuenta no existe o está desactivada"
            );
        }

        req.user = user;

        next();

    } catch (error) {
        next(error);
    }
}

function authorize(...roles) {
    return (req, res, next) => {

        if (
            !req.user ||
            !roles.includes(req.user.role)
        ) {
            res.status(403);

            return next(
                new Error(
                    "No tienes permisos para realizar esta acción"
                )
            );
        }

        next();
    };
}

module.exports = {
    protect,
    authorize
};