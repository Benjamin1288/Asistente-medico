const supabase = require('../db/supabase');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Función para generar embeddings simulados (similar a la implementación en ragService.js)
async function generateEmbedding(text) {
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
        throw error;
    }
}

/**
 * Initialize database with sample medical data
 * This script loads a dataset of diseases and their symptoms,
 * generates embeddings, and stores them in Supabase
 */
async function initializeDatabase() {
    try {
        // Sample medical data (in production, you'd load this from a proper dataset)
        const medicalData = [
            {
                name: "Influenza",
                symptoms: "fiebre alta, dolor muscular, fatiga, tos seca, dolor de cabeza, congestión nasal",
                treatment: "Reposo, hidratación, medicamentos antivirales si se prescriben, analgésicos para el dolor y la fiebre"
            },
            {
                name: "Migraña",
                symptoms: "dolor de cabeza intenso, sensibilidad a la luz y sonido, náuseas, aura visual",
                treatment: "Medicamentos específicos para migraña, ambiente tranquilo y oscuro, técnicas de relajación"
            },
            {
                name: "Gastroenteritis",
                symptoms: "náuseas, vómitos, diarrea, dolor abdominal, fiebre leve, fatiga",
                treatment: "Hidratación, dieta blanda, probióticos, reposo digestivo inicial"
            },
            {
                name: "Hipertensión arterial",
                symptoms: "dolor de cabeza, mareos, zumbido en los oídos, visión borrosa, dificultad para respirar",
                treatment: "Medicamentos antihipertensivos, dieta baja en sodio, ejercicio regular, control del estrés"
            },
            {
                name: "Diabetes tipo 2",
                symptoms: "sed excesiva, micción frecuente, fatiga, visión borrosa, heridas que sanan lentamente",
                treatment: "Control de glucosa en sangre, dieta equilibrada, ejercicio regular, medicamentos orales o insulina"
            },
            {
                name: "Asma",
                symptoms: "dificultad para respirar, sibilancias, opresión en el pecho, tos seca, especialmente por la noche",
                treatment: "Inhaladores de acción rápida, corticosteroides inhalados, evitar desencadenantes, plan de acción para el asma"
            },
            {
                name: "Depresión mayor",
                symptoms: "tristeza persistente, pérdida de interés, fatiga, cambios en el apetito, pensamientos de muerte o suicidio",
                treatment: "Terapia psicológica, antidepresivos, ejercicio regular, grupos de apoyo, cambios en el estilo de vida"
            },
            {
                name: "Artritis reumatoide",
                symptoms: "dolor articular, rigidez matutina, hinchazón en las articulaciones, fatiga, fiebre leve",
                treatment: "Antiinflamatorios, medicamentos antirreumáticos, fisioterapia, ejercicio suave, calor o frío en articulaciones"
            },
            {
                name: "Hipotiroidismo",
                symptoms: "fatiga, aumento de peso, sensibilidad al frío, estreñimiento, piel seca, depresión",
                treatment: "Hormona tiroidea sintética (levo-tiroxina), dieta rica en yodo, ejercicio regular, chequeos periódicos"
            },
            {
                name: "Neumonía",
                symptoms: "tos con flema, fiebre alta, escalofríos, dificultad para respirar, dolor torácico, fatiga",
                treatment: "Antibióticos (si es bacteriana), descanso, hidratación abundante, medicamentos para la tos"
            },
            {
                name: "Ansiedad generalizada",
                symptoms: "preocupación excesiva, tensión muscular, irritabilidad, problemas para dormir, dificultad para concentrarse",
                treatment: "Terapia cognitivo-conductual, ansiolíticos, técnicas de relajación, ejercicio regular, mindfulness"
            },
            {
                name: "Dolor lumbar crónico",
                symptoms: "dolor en la parte baja de la espalda, rigidez, dolor que se irradia a las piernas, limitación de movimiento",
                treatment: "Fisioterapia, analgésicos, ejercicios de fortalecimiento, postura correcta, calor o frío"
            }
        ];

        console.log('Generating embeddings for medical data...');

        // Process each disease
        for (const disease of medicalData) {
            // Generate embedding for symptoms
            const embedding = await generateEmbedding(disease.symptoms);

            // Insert into Supabase
            const { error } = await supabase
                .from('diseases')
                .insert({
                    name: disease.name,
                    symptoms: disease.symptoms,
                    treatment: disease.treatment,
                    embedding
                });

            if (error) throw error;
            console.log(`Added disease: ${disease.name}`);
        }

        console.log('Database initialization completed successfully');
    } catch (error) {
        console.error('Error initializing database:', error);
        process.exit(1);
    }
}

// Run the initialization
initializeDatabase().then(() => {
    console.log('Initialization complete');
    process.exit(0);
});