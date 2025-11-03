const aiService = require('../services/aiService');
const ragService = require('../services/ragService');
const historyService = require('../services/historyService');

// Controller for handling medical diagnosis requests
const createDiagnosis = async (req, res) => {
    try {
        const { symptoms } = req.body;

        if (!symptoms) {
            return res.status(400).json({ error: 'Los síntomas son requeridos' });
        }

        // Generate embeddings and search for similar cases
        const retrievedContext = await ragService.searchSimilarCases(symptoms);

        // Enrich context using MCP
        const enrichedContext = await ragService.enrichContextWithMCP(symptoms, retrievedContext);

        // Get AI diagnosis using enriched context
        const diagnosis = await aiService.generateDiagnosis(symptoms, enrichedContext);

        // Save to history
        await historyService.saveDiagnosis(symptoms, diagnosis);

        res.json(diagnosis);
    } catch (error) {
        console.error('Error en diagnóstico:', error);
        res.status(500).json({ 
            error: 'Error al procesar el diagnóstico',
            details: error.message 
        });
    }
};

module.exports = {
    createDiagnosis
};