# MediAssist IA

Sistema de diagnóstico médico asistido con inteligencia artificial

## Descripción

MediAssist IA es una aplicación web que utiliza inteligencia artificial y RAG (Retrieval Augmented Generation) para proporcionar diagnósticos médicos preliminares basados en los síntomas del usuario.

⚠️ **IMPORTANTE**: Este sistema es solo de apoyo y no sustituye un diagnóstico médico profesional.

## Requisitos Técnicos

### 1. RAG y Base de Datos Vectoriales ✅ Implementado

**Sistema de Retrieval-Augmented Generation (RAG)**
- Implementación completa con Supabase como base de datos vectorial
- Utiliza `pgvector` para almacenamiento y búsqueda de embeddings
- Sistema de búsqueda semántica para encontrar diagnósticos similares
- Integración con IA para mejorar la precisión de los diagnósticos

**Base de datos vectorial**
- Tabla `diseases` con almacenamiento de embeddings vectoriales
- Función `match_diseases` para búsqueda de similitud coseno
- Generación automática de embeddings para nuevos casos médicos
- Búsqueda eficiente de casos similares basados en síntomas

### 2. MCP (Model Context Protocol) con PostgreSQL ⚠️ NO Parcialmente Implementado

**Model Context Protocol (MCP)**
- Uso de Supabase (basado en PostgreSQL) como base de datos principal
- Integración con el protocolo de contexto para enriquecer diagnósticos
- Sistema de contexto basado en historial médico del paciente
- **Pendiente**: Implementación completa del estándar MCP con endpoints específicos

**Integración con la aplicación**
- Contexto médico recuperado de la base de datos vectorial
- Enriquecimiento de prompts de IA con información contextual
- Sistema de historial para mantener contexto entre sesiones

### 3. API de Inteligencia Artificial ✅ Implementado

**Integración de IA**
- Integración con múltiples APIs de IA (Ollama, OpenAI, Hugging Face)
- Función `generateDiagnosis` para procesamiento de síntomas
- Uso de IA para interpretación médica real, no decorativa
- **Implementado**: Diagnósticos basados en síntomas con recomendaciones personalizadas

**Opciones de IA disponibles**
- Ollama (ejecutándose localmente) - Predeterminado
- OpenAI API (opcional)
- Modelos de Hugging Face (opcional)

### 4. Automatización con n8n ⚠️ Planeado

**Flujos de trabajo automatizados**
- Sistema de notificaciones por email/SMS para nuevos diagnósticos
- Recordatorios automáticos para seguimiento de tratamientos
- Sincronización de datos médicos con servicios externos
- **Pendiente**: Implementación completa de flujos n8n

**Ejemplos de automatización**
- Notificaciones programadas para medicamentos
- Alertas automáticas basadas en severidad de diagnósticos
- Exportación automatizada de historiales médicos
- Sincronización con calendarios (Google Calendar, Outlook)

### 5. Despliegue ⚠️ Pendiente

**Hosting y accesibilidad**
- **Pendiente**: Publicación en hosting gratuito
- Opciones planeadas: Vercel (frontend) + Railway/Render (backend)
- Configuración de dominio personalizado
- SSL/TLS para conexiones seguras

## Tecnologías

- Backend: Node.js + Express
- Frontend: HTML, CSS, JavaScript (ES6+)
- Base de datos: PostgreSQL (Supabase)
- RAG + Base Vectorial: pgvector
- IA: Ollama/OpenAI/Hugging Face
- Automatización: n8n (planeado)

## Instalación

1. Clonar el repositorio
2. Instalar dependencias:
```bash
npm install
```
3. Configurar variables de entorno:
   - Copiar `.env.example` a `.env`
   - Rellenar las credenciales necesarias
4. Inicializar base de datos:
```bash
node src/backend/db/init-db.js
```

## Uso

Desarrollo:
```bash
npm run dev
```

Producción:
```bash
npm start
```

## Estructura del Proyecto

```
/src
  /frontend
    - index.html
    - styles.css
    - script.js
  /backend
    /routes
    /controllers
    /services
    /db
```

## Características

- Diagnóstico basado en síntomas con IA
- Búsqueda semántica en base de conocimientos médicos
- Historial de consultas con exportación a PDF/Excel
- Sistema de notificaciones y recordatorios
- Interfaz responsiva y profesional
- Panel de administración de diagnósticos

## Estado de Implementación

✅ **Completado**: RAG y Base de Datos Vectoriales  
⚠️ **Parcial**: MCP (Model Context Protocol)  
✅ **Completado**: API de Inteligencia Artificial  
⚠️ **Planeado**: Automatización con n8n  
⚠️ **Pendiente**: Despliegue completo  

## Licencia

ISC