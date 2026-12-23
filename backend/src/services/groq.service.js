async function askGroq(messages) {

    if (!process.env.GROQ_API_KEY) {

        const error = new Error(
            "GROQ_API_KEY no está configurada"
        );

        error.statusCode = 503;

        throw error;
    }

    const response = await fetch(
        "https://api.groq.com/openai/v1/chat/completions",
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json",

                Authorization:
                    `Bearer ${process.env.GROQ_API_KEY}`
            },

            body: JSON.stringify({

                model:
                    process.env.GROQ_MODEL ||
                    "llama-3.3-70b-versatile",

                messages,

                temperature: 0.4,

                max_tokens: 5000
            })
        }
    );

    const data = await response.json();

    if (!response.ok) {

        const error = new Error(
            data.error?.message ||
            "Error al comunicarse con Groq"
        );

        error.statusCode = response.status;

        throw error;
    }

    return (
        data.choices?.[0]?.message?.content || ""
    );
}

module.exports = {
    askGroq
};