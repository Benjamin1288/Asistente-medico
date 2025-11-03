const supabase = require('../db/supabase');

/**
 * Get notes for a specific diagnosis
 */
const getDiagnosisNotes = async (diagnosisId) => {
    try {
        const { data, error } = await supabase
            .from('diagnosis_notes')
            .select('*')
            .eq('history_id', diagnosisId)
            .order('created_at', { ascending: false });

        if (error) throw error;
        return Array.isArray(data) ? data : [];
    } catch (error) {
        console.error('Error al obtener notas:', error);
        throw new Error('Error al obtener las notas del diagnóstico');
    }
};

/**
 * Add a note to a diagnosis
 */
const addDiagnosisNote = async (diagnosisId, noteText) => {
    try {
        const { data, error } = await supabase
            .from('diagnosis_notes')
            .insert({
                history_id: diagnosisId,
                note_text: noteText
            })
            .select()
            .single();

        if (error) throw error;
        return data;
    } catch (error) {
        console.error('Error al añadir nota:', error);
        throw new Error('Error al añadir la nota');
    }
};

/**
 * Delete a note
 */
const deleteDiagnosisNote = async (diagnosisId, noteId) => {
    try {
        const { error } = await supabase
            .from('diagnosis_notes')
            .delete()
            .match({ id: noteId, history_id: diagnosisId });

        if (error) throw error;
    } catch (error) {
        console.error('Error al eliminar nota:', error);
        throw new Error('Error al eliminar la nota');
    }
};

/**
 * Get the history of diagnoses with pagination
 */
const getHistory = async (page = 1, limit = 10, filters = {}) => {
    try {
        // Calculate offset
        const offset = (page - 1) * limit;

        // Construir query base
        let query = supabase
            .from('history')
            .select('*', { count: 'exact' });

        // Aplicar filtros
        if (filters.search) {
            query = query.or(`diagnosis.ilike.%${filters.search}%,symptoms.ilike.%${filters.search}%,user_input.ilike.%${filters.search}%`);
        }
        
        if (filters.severity) {
            query = query.eq('severity', filters.severity);
        }
        
        if (filters.date) {
            // Filtrar por fecha específica
            const startDate = new Date(filters.date);
            const endDate = new Date(startDate);
            endDate.setDate(endDate.getDate() + 1);
            query = query.gte('created_at', startDate.toISOString())
                        .lt('created_at', endDate.toISOString());
        }

        // Get total count
        const { count } = await query.select('*', { count: 'exact', head: true });

        // Get paginated data
        const { data, error } = await query
            .order('created_at', { ascending: false })
            .range(offset, offset + limit - 1);

        if (error) throw error;
        
        return {
            items: data,
            pagination: {
                total: count,
                pages: Math.ceil(count / limit),
                current: page,
                limit
            }
        };
    } catch (error) {
        console.error('Error al obtener historial:', error);
        throw new Error('Error al recuperar el historial de diagnósticos');
    }
};

/**
 * Save a new diagnosis to history with enhanced information
 * @param {string} symptoms - User symptoms
 * @param {object} diagnosis - Diagnosis result
 * @returns {Promise<Object>} Saved diagnosis record
 */
const saveDiagnosis = async (symptoms, diagnosis) => {
    try {
        // Determine severity based on diagnosis content
        const severity = determineSeverity(diagnosis.diagnosis);

        const { data, error } = await supabase
            .from('history')
            .insert({
                user_input: symptoms,
                symptoms: symptoms,
                diagnosis: diagnosis.diagnosis,
                recommendations: diagnosis.recommendations,
                severity: severity,
                status: 'active',
                created_at: new Date().toISOString()
            })
            .select()
            .single();

        if (error) throw error;
        return data;
    } catch (error) {
        console.error('Error al guardar diagnóstico:', error);
        throw new Error('Error al guardar el diagnóstico en el historial');
    }
};

/**
 * Get details of a specific diagnosis
 * @param {number} id - Diagnosis ID
 * @returns {Promise<Object>} Diagnosis details
 */
const getDiagnosisById = async (id) => {
    try {
        const { data, error } = await supabase
            .from('history')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return data;
    } catch (error) {
        console.error('Error al obtener diagnóstico:', error);
        throw new Error('Error al obtener los detalles del diagnóstico');
    }
};

/**
 * Determine severity based on diagnosis content
 * @param {string} diagnosis - The diagnosis text
 * @returns {string} Severity level
 */
const determineSeverity = (diagnosis) => {
    const lowSeverityTerms = ['leve', 'común', 'menor'];
    const highSeverityTerms = ['grave', 'severo', 'emergencia', 'urgente'];
    
    const diagnosisLower = diagnosis.toLowerCase();
    
    if (highSeverityTerms.some(term => diagnosisLower.includes(term))) {
        return 'alta';
    } else if (lowSeverityTerms.some(term => diagnosisLower.includes(term))) {
        return 'baja';
    }
    return 'media';
};

module.exports = {
    getHistory,
    saveDiagnosis,
    getDiagnosisById,
    getDiagnosisNotes,
    addDiagnosisNote,
    deleteDiagnosisNote
};