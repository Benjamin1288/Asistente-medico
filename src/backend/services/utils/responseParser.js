/**
 * Helper function to parse AI response into structured sections
 * Versión simplificada que retorna el texto con formato básico
 * @param {string} response - Raw AI response
 * @returns {object} Structured response with diagnosis, description, and recommendations
 */
const parseAIResponse = (response) => {
    try {
        // Extraer secciones principales usando regex básico
        const diagnosisMatch = response.match(/diagnóstico[:\s]+(.*?)(?=descripción|\n\n|$)/i);
        const descriptionMatch = response.match(/descripción[:\s]+(.*?)(?=recomendaciones|\n\n|$)/i);
        const recommendationsMatch = response.match(/recomendaciones[:\s]+(.*?)(?=\n\n|$)/i);

        // Formatear recomendaciones como lista
        const recommendations = recommendationsMatch ? 
            recommendationsMatch[1]
                .split(/[•\-\*]|\d+\./)
                .map(rec => rec.trim())
                .filter(rec => rec.length > 0) : 
            [];

        return {
            diagnosis: (diagnosisMatch ? diagnosisMatch[1].trim() : ''),
            description: (descriptionMatch ? descriptionMatch[1].trim() : response),
            recommendations: recommendations.length > 0 ? recommendations : [
                "Consulte a un médico para una evaluación detallada",
                "Mantenga un registro de sus síntomas",
                "Si los síntomas empeoran, busque atención médica inmediata"
            ]
        };
    } catch (error) {
        console.error('Error parsing AI response:', error);
        return {
            diagnosis: 'Análisis Preliminar',
            description: response,
            recommendations: [
                "Por favor consulte a un profesional médico",
                "Este es solo un análisis preliminar"
            ]
        };
    }
};

module.exports = {
    parseAIResponse
};