import { GoogleGenAI, Type } from "@google/genai";
import { PrescriptionItem, CalendarEvent } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const PROMPTS = {
    en: {
        prescription: `
Analyze the following image of a medical prescription. Extract the medication name, the dosage (e.g., '1 tablet', '10 ml'), the administration frequency (e.g., 'every 8 hours', 'once a day'), and the treatment duration (e.g., 'for 7 days', 'indefinitely').
Return the results in a strict JSON array format. Each object in the array must have the following lowercase keys: 'medicamento', 'dosis', 'frecuencia', 'duracion'.
Do not include explanations, introductory text, or anything other than the JSON array. If the image is not a prescription or you cannot extract information, return an empty JSON array [].
`,
        calendar: (prescriptions: PrescriptionItem[], startDate: string) => `
You are an expert calendar assistant. Your task is to generate a medication schedule based on a list of prescriptions and a start date and time.

Treatment start date and time: ${startDate}

Prescriptions:
${JSON.stringify(prescriptions, null, 2)}

Instructions:
1.  Calculate all necessary medication doses from the start date and time.
2.  Interpret the frequency (e.g., 'every 8 hours', 'once a day'). If the frequency is daily, use the time from the start date for the first dose.
3.  Interpret the duration (e.g., 'for 7 days', 'for 1 month').
4.  For each dose, generate a JSON object. The event duration should be 30 minutes.
5.  The 'summary' MUST be in the exact format: "Take [medication name] - [dose]". For example: "Take Paracetamol - 1 tablet".
6.  Return a JSON array of these objects. Each object must have these exact keys: "summary", "start_time" (date and time in ISO 8601 UTC format), "end_time" (date and time in ISO 8601 UTC format).
7.  DO NOT include explanations, introductory text, or anything other than the JSON array. If you cannot generate a schedule, return an empty array [].
`,
        apiErrorPrescription: "There was a problem communicating with the AI service. Please check your API key and try again.",
        apiErrorCalendar: "There was a problem generating the schedule. Please try again."
    },
    es: {
        prescription: `
Analiza la siguiente imagen de una receta médica. Extrae el nombre del medicamento, la dosis (ej. '1 comprimido', '10 ml'), la frecuencia de administración (ej. 'cada 8 horas', 'una vez al día') y la duración del tratamiento (ej. 'por 7 días', 'indefinido').
Devuelve los resultados en un formato de arreglo JSON estricto. Cada objeto en el arreglo debe tener las siguientes claves en español y en minúsculas: 'medicamento', 'dosis', 'frecuencia', 'duracion'.
No incluyas explicaciones, texto introductorio, ni nada que no sea el arreglo JSON. Si la imagen no es una receta o no puedes extraer información, devuelve un arreglo JSON vacío [].
`,
        calendar: (prescriptions: PrescriptionItem[], startDate: string) => `
Eres un asistente de calendario experto. Tu tarea es generar un calendario de medicación basado en una lista de prescripciones y una fecha y hora de inicio.

Fecha y hora de inicio del tratamiento: ${startDate}

Prescripciones:
${JSON.stringify(prescriptions, null, 2)}

Instrucciones:
1.  Calcula todas las tomas de medicamentos necesarias a partir de la fecha y hora de inicio.
2.  Interpreta la frecuencia (ej. 'cada 8 horas', 'una vez al día'). Si la frecuencia es diaria, usa la hora de la fecha de inicio para la primera toma.
3.  Interpreta la duración (ej. 'por 7 días', 'por 1 mes').
4.  Para cada toma, genera un objeto JSON. La duración del evento debe ser de 30 minutos.
5.  El 'summary' DEBE tener el formato exacto: "Tomar [nombre del medicamento] - [dosis]". Por ejemplo: "Tomar Paracetamol - 1 comprimido".
6.  Devuelve un arreglo JSON de estos objetos. Cada objeto debe tener estas claves exactas: "summary", "start_time" (fecha y hora en formato ISO 8601 UTC), "end_time" (fecha y hora en formato ISO 8601 UTC).
7.  NO incluyas explicaciones, texto introductorio, ni nada que no sea el arreglo JSON. Si no puedes generar un calendario, devuelve un arreglo vacío [].
`,
        apiErrorPrescription: "Hubo un problema al comunicarse con el servicio de IA. Por favor, revisa tu clave de API e inténtalo de nuevo.",
        apiErrorCalendar: "Hubo un problema al generar la agenda. Inténtalo de nuevo."
    }
};

export const extractPrescriptionData = async (base64Image: string, lang: 'en' | 'es'): Promise<PrescriptionItem[]> => {
    const mimeType = base64Image.substring(base64Image.indexOf(":") + 1, base64Image.indexOf(";"));
    const imageData = base64Image.split(',')[1];
    
    if (!imageData || !mimeType) {
        throw new Error("Invalid base64 image format");
    }

    const imagePart = {
        inlineData: {
            mimeType,
            data: imageData,
        },
    };

    const textPart = {
        text: PROMPTS[lang].prescription,
    };

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [imagePart, textPart] },
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            medicamento: { type: Type.STRING },
                            dosis: { type: Type.STRING },
                            frecuencia: { type: Type.STRING },
                            duracion: { type: Type.STRING },
                        },
                        required: ["medicamento", "dosis", "frecuencia", "duracion"]
                    }
                }
            }
        });
        const jsonStr = response.text.trim();
        return JSON.parse(jsonStr);
    } catch (error) {
        console.error("Error calling Gemini API for prescription:", error);
        throw new Error(PROMPTS[lang].apiErrorPrescription);
    }
};

export const generateCalendarEvents = async (prescriptions: PrescriptionItem[], startDate: Date, lang: 'en' | 'es'): Promise<CalendarEvent[]> => {
    const prompt = PROMPTS[lang].calendar(prescriptions, startDate.toISOString());

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            summary: { type: Type.STRING },
                            start_time: { type: Type.STRING },
                            end_time: { type: Type.STRING },
                        },
                        required: ["summary", "start_time", "end_time"]
                    }
                },
                maxOutputTokens: 16384,
                thinkingConfig: { thinkingBudget: 1024 },
            }
        });
        const jsonStr = response.text.trim();
        return JSON.parse(jsonStr);
    } catch (error) {
        console.error("Error calling Gemini API for calendar:", error);
        throw new Error(PROMPTS[lang].apiErrorCalendar);
    }
};