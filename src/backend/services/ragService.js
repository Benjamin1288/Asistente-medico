const supabase = require('../db/supabase');
const { HfInference } = require('@huggingface/inference');
require('dotenv').config();

// Initialize HuggingFace client
const hf = new HfInference(process.env.HF_TOKEN);

/**
 * Search for similar medical cases using vector similarity
 * Implements RAG (Retrieval Augmented Generation) pattern
 * @param {string} symptoms - User symptoms
 * @returns {Promise<Object>} Relevant medical context
 */
const searchSimilarCases = async (symptoms) => {
    try {
        // Generate embeddings for the input symptoms
        const embedding = await generateEmbedding(symptoms);

        // Search for similar cases using vector similarity
        const { data, error } = await supabase
            .rpc('match_diseases', {
                query_embedding: embedding,
                match_threshold: 0.7,
                match_count: 5
            });

        if (error) throw error;

        if (!data || data.length === 0) {
            return {
                relevantCases: [],
                context: 'No se encontraron casos similares en la base de datos.'
            };
        }

        // Process and structure the retrieved data
        const relevantCases = data.map(({name, symptoms, treatment, similarity}) => ({
            name,
            symptoms,
            treatment,
            confidence: Math.round(similarity * 100)
        }));

        // Generate a consolidated context for the AI
        const context = generateContext(relevantCases);

        return {
            relevantCases,
            context
        };
    } catch (error) {
        console.error('Error en búsqueda de casos similares:', error);
        throw new Error('Error al buscar casos médicos similares');
    }
};

/**
 * Generate embeddings for text using OpenAI's API
 * @param {string} text - Text to generate embeddings for
 * @returns {Promise<Array>} Vector embedding
 */
const generateEmbedding = async (text) => {
    try {
        // Implementación simplificada de embeddings usando TF-IDF simulado
        const words = text.toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '') // Eliminar acentos
            .split(/\W+/)
            .filter(word => word.length > 2); // Filtrar palabras muy cortas

        // Crear un vector de 1536 dimensiones (tamaño común para embeddings)
        const embedding = new Array(1536).fill(0);
        
        // Implementar un hash consistente para las palabras
        words.forEach(word => {
            const hashValue = Array.from(word).reduce(
                (hash, char) => ((hash << 5) - hash) + char.charCodeAt(0) | 0,
                0
            );
            const index = Math.abs(hashValue) % 1536;
            embedding[index] += 1;
        });

        // Normalizar el vector
        const magnitude = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
        const normalizedEmbedding = magnitude === 0 
            ? embedding 
            : embedding.map(val => val / magnitude);

        return normalizedEmbedding;
    } catch (error) {
        console.error('Error al generar embedding:', error);
        throw new Error('Error al generar vector de texto');
    }
};

/**
 * Generate a consolidated context from relevant cases
 * @param {Array} cases - Array of relevant medical cases
 * @returns {string} Consolidated context
 */
const generateContext = (cases) => {
    let context = 'Basado en los casos médicos similares encontrados:\n\n';

    cases.forEach((case_, index) => {
        context += `Caso ${index + 1} (${case_.confidence}% de similitud):\n`;
        context += `- Diagnóstico: ${case_.name}\n`;
        context += `- Síntomas comunes: ${case_.symptoms}\n`;
        context += `- Tratamiento recomendado: ${case_.treatment}\n\n`;
    });

    return context;
};

/**
 * Process and enrich context with MCP integration
 * @param {string} symptoms - User symptoms
 * @param {Object} retrievedContext - Context from vector search
 * @returns {Promise<Object>} Enriched context
 */
const enrichContextWithMCP = async (symptoms, retrievedContext) => {
    // Implement Model Context Protocol here
    // This would integrate with Supabase or other context sources
    // to provide additional relevant information to the model
    
    const enrichedContext = {
        userSymptoms: symptoms,
        retrievedCases: retrievedContext.relevantCases,
        additionalContext: retrievedContext.context,
        metadata: {
            timestamp: new Date().toISOString(),
            confidence: retrievedContext.relevantCases.length > 0 
                ? Math.max(...retrievedContext.relevantCases.map(c => c.confidence))
                : 0
        }
    };

    return enrichedContext;
};

module.exports = {
    searchSimilarCases,
    enrichContextWithMCP
};