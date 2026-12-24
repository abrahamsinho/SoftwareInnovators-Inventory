function validate(requiredFields = []) {
    return (req, res, next) => {
        if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
            return res.status(400).json({ success: false, message: "El cuerpo debe ser un objeto JSON" });
        }

        const missing = requiredFields.filter((field) => {
            const value = req.body[field];
            return value === undefined || value === null ||
                (typeof value === "string" && value.trim() === "");
        });

        if (missing.length) {
            return res.status(400).json({
                success: false,
                message: `Campos obligatorios: ${missing.join(", ")}`
            });
        }
        next();
    };
}
module.exports = validate;
