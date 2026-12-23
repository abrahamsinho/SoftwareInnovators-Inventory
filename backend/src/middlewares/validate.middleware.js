function validate(requiredFields = []) {

    return (req, res, next) => {

        const missing = requiredFields.filter((field) => {

            const value = req.body[field];

            return (
                value === undefined ||
                value === null ||
                String(value).trim() === ""
            );
        });

        if (missing.length) {

            res.status(400);

            return next(
                new Error(
                    `Campos obligatorios: ${missing.join(", ")}`
                )
            );
        }

        next();
    };
}

module.exports = validate;