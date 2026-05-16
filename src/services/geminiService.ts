import { GoogleGenAI } from "@google/genai";
import { BusinessContext, ClusterResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function interpretClusters(
  context: BusinessContext,
  clusters: ClusterResult[],
  variablesUsed: string[]
): Promise<ClusterResult[]> {
  const prompt = `
    Eres un experto en analítica de negocios y estrategia.
    Contexto del Negocio:
    - Sector: ${context.sector}
    - Problema: ${context.problem}
    - Objetivo: ${context.objective}

    Se ha realizado un análisis de clustering utilizando las siguientes variables: ${variablesUsed.join(", ")}.
    Los centroides (promedios) de cada cluster son:
    ${clusters.map((c, i) => `Cluster ${i}: ${JSON.stringify(c.centroid)}`).join("\n")}

    Tu tarea es:
    1. Darle un nombre estratégico a cada cluster (ej: "Clientes VIP de Alta Frecuencia").
    2. Proporcionar una descripción del comportamiento de este grupo.
    3. Definir una estrategia completa para cada segmento que incluya:
       - Definición del segmento
       - Producto
       - Marketing
       - Precios
       - Fidelización
       - Retención
       - Comunicación
       - Promociones
       - 3 recomendaciones accionables.

    Responde ÚNICAMENTE en formato JSON siguiendo esta estructura exacta:
    [
      {
        "clusterIndex": 0,
        "label": "Nombre del Cluster",
        "description": "Breve descripción",
        "strategy": {
          "definition": "...",
          "product": "...",
          "marketing": "...",
          "pricing": "...",
          "loyalty": "...",
          "retention": "...",
          "communication": "...",
          "promotions": "...",
          "recommendations": ["Recom 1", "Recom 2", "Recom 3"]
        }
      },
      ...
    ]
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const interpretations = JSON.parse(response.text || "[]");
    
    return clusters.map((c, i) => {
      const interp = interpretations.find((item: any) => item.clusterIndex === i);
      if (interp) {
        return { ...c, ...interp };
      }
      return c;
    });
  } catch (error) {
    console.error("Error interpretando clusters:", error);
    return clusters;
  }
}

export async function generateFinalReport(state: any): Promise<string> {
  const prompt = `
    Genera un informe ejecutivo detallado en Markdown para un proyecto de clustering.
    
    Datos del proyecto:
    - Sector: ${state.businessContext.sector}
    - Problema: ${state.businessContext.problem}
    - Objetivo: ${state.businessContext.objective}
    - Variables utilizadas: ${state.selectedVariables.join(", ")}
    - Método de normalización: ${state.normalizationMethod}
    - Número de clusters: ${state.clusterCount}
    
    Interpretación de los segmentos:
    ${state.clusteringResults.map((c: any) => `
      - ${c.label}: ${c.description}
      - Estrategia: ${JSON.stringify(c.strategy)}
    `).join("\n")}

    El informe debe ser profesional, en español, e incluir las secciones solicitadas:
    Introducción, Objetivo, Descripción del Negocio, Descripción de la Base de Datos, Variables, EDA, Correlaciones, Normalización, Modelo, Interpretación de Segmentos y Conclusiones Estratégicas.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    return response.text || "Error generando el informe.";
  } catch (error) {
    console.error("Error generando informe:", error);
    return "Error al generar el informe final.";
  }
}
