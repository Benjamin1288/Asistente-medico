const historyService = require('../services/historyService');

/**
 * Get notes for a specific diagnosis
 */
const getDiagnosisNotes = async (req, res) => {
    try {
        const { id } = req.params;
        const notes = await historyService.getDiagnosisNotes(id);
        res.json({ notes: Array.isArray(notes) ? notes : [] });
    } catch (error) {
        console.error('Error al obtener notas:', error);
        res.status(500).json({
            error: 'Error al obtener las notas',
            details: error.message
        });
    }
};

/**
 * Add a note to a diagnosis
 */
const addDiagnosisNote = async (req, res) => {
    try {
        const { id } = req.params;
        const { note } = req.body;
        const newNote = await historyService.addDiagnosisNote(id, note);
        res.json(newNote);
    } catch (error) {
        console.error('Error al añadir nota:', error);
        res.status(500).json({ 
            error: 'Error al añadir la nota',
            details: error.message 
        });
    }
};

/**
 * Delete a note
 */
const deleteDiagnosisNote = async (req, res) => {
    try {
        const { id, noteId } = req.params;
        await historyService.deleteDiagnosisNote(id, noteId);
        res.json({ success: true });
    } catch (error) {
        console.error('Error al eliminar nota:', error);
        res.status(500).json({ 
            error: 'Error al eliminar la nota',
            details: error.message 
        });
    }
};

/**
 * Get paginated history of diagnoses
 */
const getHistory = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const { search, severity, date } = req.query;
        
        // Obtener historial con filtros
        const history = await historyService.getHistory(page, limit, {
            search,
            severity,
            date
        });
        
        // Asegurar que los datos tengan un formato consistente
        const formattedData = {
            items: history.items.map(item => ({
                id: item.id,
                diagnosis: item.diagnosis || '',
                symptoms: item.symptoms || item.user_input || '',
                recommendations: Array.isArray(item.recommendations) ? item.recommendations : [],
                severity: item.severity || 'media',
                created_at: item.created_at,
                status: item.status || 'active'
            })),
            pagination: history.pagination
        };
        
        res.json(formattedData);
    } catch (error) {
        console.error('Error al obtener historial:', error);
        res.status(500).json({ 
            error: 'Error al obtener el historial',
            details: error.message 
        });
    }
};

/**
 * Get a specific diagnosis by ID
 */
const getDiagnosisById = async (req, res) => {
    try {
        const { id } = req.params;
        const diagnosis = await historyService.getDiagnosisById(id);
        if (!diagnosis) {
            return res.status(404).json({ 
                error: 'Diagnóstico no encontrado' 
            });
        }
        res.json(diagnosis);
    } catch (error) {
        console.error('Error al obtener diagnóstico:', error);
        res.status(500).json({ 
            error: 'Error al obtener el diagnóstico',
            details: error.message 
        });
    }
};

module.exports = {
    getHistory,
    getDiagnosisById,
    getDiagnosisNotes,
    addDiagnosisNote,
    deleteDiagnosisNote
};