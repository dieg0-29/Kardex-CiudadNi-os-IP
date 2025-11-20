
import { Producto } from "../types";

// Servicio Dummy para evitar errores de compilación si no se usa la API
// y el paquete @google/genai no está disponible en el entorno de build.

export const getChefSuggestions = async (products: Producto[]) => {
  return "Funcionalidad de Chef IA desactivada temporalmente.";
};
