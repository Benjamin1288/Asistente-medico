const { parseAIResponse } = require('./utils/responseParser');
require('dotenv').config();

// Importar fetch de node:fetch (disponible en Node.js moderno)
const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

// Función para hacer peticiones a Ollama
async function fetchOllama(prompt) {
    try {
        console.log('Intentando conectar con Ollama...');
        
        const response = await fetch('http://localhost:11434/api/generate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: 'deepseek-r1:8b',
                prompt: prompt,
                stream: false
            })
        });

        if (!response.ok) {
            throw new Error(`Error de HTTP: ${response.status} - ${response.statusText}`);
        }

        const data = await response.json();
        
        if (!data.response) {
            throw new Error('No se recibió respuesta válida de Ollama');
        }

        console.log('Respuesta recibida de Ollama exitosamente');
        return data.response;
    } catch (error) {
        if (error.code === 'ECONNREFUSED') {
            console.error('No se pudo conectar con Ollama. ¿Está Ollama ejecutándose?');
            throw new Error('No se pudo conectar con Ollama. Por favor, verifica que Ollama esté ejecutándose.');
        }
        console.error('Error llamando a Ollama:', error);
        throw new Error('Error al comunicarse con Ollama: ' + error.message);
    }
}

/**
 * Generate a medical diagnosis using AI
 * @param {string} symptoms - User symptoms
 * @param {object} context - Retrieved medical context from RAG
 * @returns {Promise<object>} Diagnosis object
 */
const generateDiagnosis = async (symptoms, context) => {
    try {
        const prompt = `Eres un asistente médico de IA. Basándote en los siguientes síntomas y contexto, proporciona un diagnóstico preliminar estructurado.

Síntomas reportados:
${symptoms}

Contexto médico adicional:
${JSON.stringify(context, null, 2)}

Por favor, proporciona tu análisis en el siguiente formato:

DIAGNÓSTICO PRELIMINAR:
[Tu diagnóstico inicial aquí]

DESCRIPCIÓN:
[Explicación detallada]

RECOMENDACIONES:
- [Primera recomendación]
- [Segunda recomendación]
- [Tercera recomendación]`;

        // Llamada a Ollama
        const aiResponse = await fetchOllama(prompt);
        
        // Add disclaimer
        const disclaimer = "Este es un diagnóstico preliminar generado por IA y no sustituye la opinión de un profesional médico. Por favor, consulte a un profesional de la salud para una evaluación completa.";

        // Parsear la respuesta usando el formato estructurado
        const sections = parseAIResponse(aiResponse);

        return {
            diagnosis: sections.diagnosis || "Diagnóstico preliminar",
            description: sections.description || response,
            recommendations: sections.recommendations || [
                "Consulte a un médico para un diagnóstico profesional",
                "Si los síntomas son severos, busque atención médica inmediata",
                "Mantenga un registro de sus síntomas y su evolución"
            ],
            disclaimer
        };
    } catch (error) {
        console.error('Error en el servicio de IA:', error);
        throw new Error('Error al generar el diagnóstico');
    }
};

module.exports = {
    generateDiagnosis
};