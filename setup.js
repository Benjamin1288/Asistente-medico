const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

/**
 * Setup script for MediAssist IA development environment
 */
async function setupEnvironment() {
    try {
        console.log('🚀 Iniciando configuración del entorno de desarrollo...\n');

        // 1. Check if .env exists
        if (!fs.existsSync('.env')) {
            console.log('📝 Creando archivo .env desde .env.example...');
            const envExample = `PORT=3000
SUPABASE_URL=your_supabase_url
SUPABASE_KEY=your_supabase_key
OPENAI_API_KEY=your_openai_key
# DEEPSEEK_KEY=your_deepseek_key
# HF_TOKEN=your_huggingface_token`;
            
            fs.writeFileSync('.env', envExample);
            console.log('✅ Archivo .env creado. Por favor, configura tus credenciales.\n');
        }

        // 2. Install dependencies
        console.log('📦 Instalando dependencias...');
        execSync('npm install', { stdio: 'inherit' });
        console.log('✅ Dependencias instaladas correctamente.\n');

        // 3. Check database configuration
        console.log('🗄️ Verificando configuración de base de datos...');
        const dbSetupScript = path.join('src', 'backend', 'db', 'schema.sql');
        if (fs.existsSync(dbSetupScript)) {
            console.log('ℹ️ Encontrado script de configuración de base de datos.');
            console.log('ℹ️ Ejecuta este script en tu proyecto Supabase.\n');
        }

        // 4. Print setup instructions
        console.log(`
🎉 Configuración completada!

Para comenzar:

1. Edita el archivo .env con tus credenciales:
   - SUPABASE_URL
   - SUPABASE_KEY
   - OPENAI_API_KEY (o las credenciales alternativas)

2. Configura la base de datos en Supabase:
   - Ejecuta el script en src/backend/db/schema.sql
   - Habilita la extensión pgvector

3. Inicializa la base de datos:
   npm run init-db

4. Inicia el servidor en modo desarrollo:
   npm run dev

5. Abre http://localhost:3000 en tu navegador

⚠️ Importante: Este sistema es solo de apoyo y no sustituye un diagnóstico médico profesional.

Para más información, consulta el archivo README.md
`);

    } catch (error) {
        console.error('❌ Error durante la configuración:', error);
        process.exit(1);
    }
}

setupEnvironment();