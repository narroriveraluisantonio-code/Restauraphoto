require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { GoogleGenAI, Modality } = require('@google/genai');

const app = express();
const port = 3001;

// Middleware
app.use(cors()); // Permite que tu frontend se comunique con este servidor
app.use(express.json({ limit: '10mb' })); // Permite al servidor recibir datos (como imágenes)

// --- Configuración de Gemini AI ---
const API_KEY = process.env.API_KEY;
if (!API_KEY || API_KEY === "aqui_va_tu_clave_secreta_de_google_ai") {
  console.error("\n\nERROR CRÍTICO: No has configurado tu API_KEY en el archivo .env\n\n");
  process.exit(1); // Detiene el servidor si la clave no está
}
const ai = new GoogleGenAI({ apiKey: API_KEY });
const imageModel = 'gemini-2.5-flash-image';

// --- Ruta de la API para restaurar fotos ---
app.post('/api/restore', async (req, res) => {
  try {
    const { base64Image, mimeType, prompt } = req.body;

    if (!base64Image || !mimeType || !prompt) {
      return res.status(400).json({ error: 'Faltan datos: imagen, tipo de imagen o prompt.' });
    }

    const response = await ai.models.generateContent({
        model: imageModel,
        contents: {
            parts: [
                { inlineData: { data: base64Image, mimeType: mimeType } },
                { text: prompt },
            ],
        },
        config: {
            responseModalities: [Modality.IMAGE],
        },
    });

    const candidate = response.candidates?.[0];

    if (response.promptFeedback?.blockReason) {
      throw new Error(`La petición fue bloqueada por: ${response.promptFeedback.blockReason}.`);
    }

    if (!candidate || (candidate.finishReason && candidate.finishReason !== 'STOP')) {
        throw new Error(`La generación de imagen se detuvo. Razón: ${candidate?.finishReason || 'Desconocida'}.`);
    }

    const imagePart = candidate.content?.parts?.find(part => part.inlineData);
    if (imagePart?.inlineData) {
      res.status(200).json({ restoredBase64: imagePart.inlineData.data });
    } else {
        const textResponse = response.text || "No se encontró imagen en la respuesta de la API.";
        throw new Error(`El modelo devolvió texto en lugar de una imagen: "${textResponse}"`);
    }

  } catch (error) {
    console.error('Error en /api/restore:', error);
    res.status(500).json({ error: error.message || 'Ocurrió un error desconocido en el servidor.' });
  }
});

// Iniciar el servidor
app.listen(port, () => {
  console.log(`Servidor Backend escuchando en http://localhost:${port}`);
});