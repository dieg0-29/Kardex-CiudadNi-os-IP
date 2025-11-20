import { GoogleGenAI } from "@google/genai";
import { Producto } from "../types";

// Initialize the client with the API Key from the environment
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Suggests a menu based on available inventory using Gemini.
 */
export const getChefSuggestions = async (products: Producto[]) => {
  if (!process.env.API_KEY) {
    return "Error: API Key no configurada. Por favor configura tu API Key de Gemini.";
  }

  // Filter products with stock > 0
  const availableIngredients = products
    .filter(p => p.stockActual > 0)
    .map(p => `- ${p.nombre}: ${p.stockActual} ${p.unidad}`)
    .join('\n');

  const prompt = `
    Actúa como un jefe de cocina experto en gestión de comedores infantiles y albergues.
    Tengo los siguientes ingredientes disponibles en el almacén "Ciudad de los Niños":
    
    ${availableIngredients}
    
    Por favor, sugiere:
    1. Un menú balanceado para mañana (Desayuno, Almuerzo y Cena) utilizando principalmente estos ingredientes.
    2. Identifica si hay algún ingrediente crítico que falte para completar nutricionalmente el día.
    3. Dame un consejo breve para conservar mejor los productos perecibles de la lista.

    Formatea la respuesta en Markdown limpio y amigable. Usa un tono cálido y servicial.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error llamando a Gemini:", error);
    return "Lo siento, hubo un problema consultando al Chef IA. Intenta nuevamente más tarde.";
  }
};