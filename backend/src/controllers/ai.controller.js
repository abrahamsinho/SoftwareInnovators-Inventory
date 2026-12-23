const Prototype = require("../models/Prototype");
const Conversation = require("../models/Conversation");
const { askGroq } = require("../services/groq.service");
const asyncHandler = require("../utils/asyncHandler");

// Conversar con la inteligencia artificial
exports.chat = asyncHandler(async (req, res) => {

    const {
        prototypeId,
        message
    } = req.body;

    if (
        !message ||
        typeof message !== "string"
    ) {
        res.status(400);
        throw new Error("Debes enviar un mensaje");
    }

    // Verificar que el prototipo pertenece al usuario
    const prototype = await Prototype.findOne({
        _id: prototypeId,
        user: req.user._id
    });

    if (!prototype) {
        res.status(404);
        throw new Error("Prototipo no encontrado");
    }

    // Buscar conversación existente
    let conversation = await Conversation.findOne({
        prototype: prototype._id,
        user: req.user._id
    });

    // Crear conversación si no existe
    if (!conversation) {

        conversation = await Conversation.create({
            prototype: prototype._id,
            user: req.user._id,
            messages: []
        });
    }

    // Instrucciones para la IA
    const systemPrompt = `
Eres un asistente de análisis y prototipado
de software para Software Innovators Inventory.

Tu objetivo es ayudar a los usuarios a diseñar
sistemas de inventario.

Debes trabajar para sistemas de:

- Gimnasios.
- Tiendas.
- Otros negocios.

Primero realiza preguntas claras y progresivas
para entender los requisitos del usuario.

Cuando el usuario solicite una vista o prototipo,
genera HTML completo y autónomo.

Devuelve el HTML dentro de un único bloque
marcado como html.

No incluyas scripts externos.

Tipo de sistema: ${prototype.systemType}

Nombre del proyecto: ${prototype.name}

Descripción: ${prototype.description || "Sin descripción todavía"}
`;

    // Recuperar últimos mensajes
    const history = conversation.messages
        .slice(-16)
        .map((item) => ({
            role: item.role,
            content: item.content
        }));

    // Enviar mensajes a Groq
    const answer = await askGroq([

        {
            role: "system",
            content: systemPrompt
        },

        ...history,

        {
            role: "user",
            content: message
        }

    ]);

    // Guardar conversación
    conversation.messages.push(
        {
            role: "user",
            content: message
        },
        {
            role: "assistant",
            content: answer
        }
    );

    await conversation.save();

    res.json({

        success: true,

        data: {
            conversationId: conversation._id,
            answer
        }
    });
});

// Consultar conversación
exports.getConversation = asyncHandler(async (req, res) => {

    const conversation = await Conversation.findOne({

        prototype: req.params.prototypeId,

        user: req.user._id

    });

    res.json({
        success: true,
        data: { conversation }
    });
});