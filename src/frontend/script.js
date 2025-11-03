// Constantes globales
const API_BASE_URL = 'http://localhost:3000/api';
const DIAGNOSE_ENDPOINT = `${API_BASE_URL}/diagnose`;
const HISTORY_ENDPOINT = `${API_BASE_URL}/history`;

// Estado global
let currentFilters = {
    search: '',
    severity: '',
    date: ''
};

// Función de paginación
async function loadHistoryPage(page = 1, limit = 5) {
    try {
        showLoading();
        const params = new URLSearchParams({
            page: page,
            limit: limit,
            ...(currentFilters.search && { search: currentFilters.search }),
            ...(currentFilters.severity && { severity: currentFilters.severity }),
            ...(currentFilters.date && { date: currentFilters.date })
        });

        const response = await fetch(`${HISTORY_ENDPOINT}?${params}`);
        if (!response.ok) {
            throw new Error('Error al obtener el historial');
        }
        const data = await response.json();
        displayHistory(data);
    } catch (error) {
        console.error('Error:', error);
        alert('Error al cargar el historial');
    } finally {
        hideLoading();
    }
}

// Función para mostrar el diagnóstico
function displayDiagnosis(data) {
    const diagnosisResult = document.getElementById('diagnosisResult');
    const diagnosisName = document.getElementById('diagnosisName');
    const diagnosisDescription = document.getElementById('diagnosisDescription');
    const recommendationsList = document.getElementById('recommendations');

    diagnosisName.textContent = data.diagnosis;
    diagnosisDescription.textContent = data.description;
    
    recommendationsList.innerHTML = '';
    data.recommendations.forEach(rec => {
        const li = document.createElement('li');
        li.textContent = rec;
        recommendationsList.appendChild(li);
    });

    diagnosisResult.classList.remove('hidden');
}

// Función para mostrar el historial
function displayHistory(data) {
    const historyList = document.getElementById('historyList');
    historyList.innerHTML = '';
    
    if (!data.items || data.items.length === 0) {
        historyList.innerHTML = '<p>No hay consultas previas</p>';
        return;
    }

    // Display history items
    const historyItems = data.items.map(item => `
        <div id="card-${item.id}" class="diagnosis-card" style="margin-bottom: 1rem; padding: 1rem; border: 1px solid #ddd; border-radius: 8px;">
            <div class="diagnosis-header" style="display: flex; justify-content: space-between; align-items: center;">
                <h3 style="margin: 0;">${item.diagnosis || 'Diagnóstico no disponible'}</h3>
                <div class="header-actions">
                    ${item.severity ? `
                        <span class="severity-badge ${item.severity}" style="padding: 0.25rem 0.5rem; border-radius: 4px; font-size: 0.8rem;">
                            ${item.severity.toUpperCase()}
                        </span>
                    ` : ''}
                    <button 
                        id="expand-btn-${item.id}"
                        onclick="toggleDetails(${item.id})" 
                        class="btn-secondary" 
                        style="margin-left: 0.5rem; padding: 0.25rem 0.5rem; font-size: 0.8rem;"
                    >Expandir</button>
                </div>
            </div>
            <div style="color: #666; font-size: 0.9rem; margin: 0.5rem 0;">
                ${new Date(item.created_at).toLocaleString()}
            </div>
            <div class="diagnosis-body">
                <p><strong>Síntomas:</strong> ${item.symptoms || item.user_input || 'No especificados'}</p>
                ${Array.isArray(item.recommendations) && item.recommendations.length > 0 ? `
                    <div class="recommendations">
                        <strong>Recomendaciones:</strong>
                        <ul>
                            ${item.recommendations.map(rec => `<li>${rec}</li>`).join('')}
                        </ul>
                    </div>
                ` : ''}
            </div>
        </div>
    `).join('');

    // Agregar controles de paginación
    let paginationHtml = '';
    if (data.pagination) {
        const { current, pages } = data.pagination;
        paginationHtml = `
            <div class="pagination" style="margin-top: 1rem; text-align: center;">
                <button 
                    onclick="loadHistoryPage(${current - 1})"
                    ${current <= 1 ? 'disabled' : ''}
                    style="margin: 0 0.5rem;"
                >Anterior</button>
                <span>Página ${current} de ${pages}</span>
                <button 
                    onclick="loadHistoryPage(${current + 1})"
                    ${current >= pages ? 'disabled' : ''}
                    style="margin: 0 0.5rem;"
                >Siguiente</button>
            </div>
        `;
    }

    historyList.innerHTML = historyItems + paginationHtml;

    // Agregar estilos para las insignias de severidad
    const style = document.createElement('style');
    style.textContent = `
        .severity-badge.alta { background-color: #dc3545; color: white; }
        .severity-badge.media { background-color: #ffc107; color: black; }
        .severity-badge.baja { background-color: #28a745; color: white; }
    `;
    document.head.appendChild(style);
}

// Función debounce para limitar llamadas API
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Funciones del spinner de carga
function showLoading() {
    document.getElementById('loadingSpinner').classList.remove('hidden');
}

function hideLoading() {
    document.getElementById('loadingSpinner').classList.add('hidden');
}

// Función para aplicar filtros
async function applyFilters() {
    const searchInput = document.getElementById('searchInput');
    const severityFilter = document.getElementById('severityFilter');
    const dateFilter = document.getElementById('dateFilter');
    
    currentFilters = {
        search: searchInput.value,
        severity: severityFilter.value,
        date: dateFilter.value
    };
    await loadHistoryPage(1);
}

// Inicialización cuando el DOM está listo
document.addEventListener('DOMContentLoaded', () => {
    const diagnosisForm = document.getElementById('diagnosisForm');
    const showHistoryBtn = document.getElementById('showHistory');
    const historyList = document.getElementById('historyList');
    const historyFilters = document.getElementById('historyFilters');
    const searchInput = document.getElementById('searchInput');
    const severityFilter = document.getElementById('severityFilter');
    const dateFilter = document.getElementById('dateFilter');
    const clearFiltersBtn = document.getElementById('clearFilters');

    // Manejar envío del formulario
    diagnosisForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const symptomsInput = document.getElementById('symptoms');
        const symptoms = symptomsInput.value.trim();
        
        if (!symptoms) {
            alert('Por favor, describe tus síntomas');
            return;
        }

        try {
            showLoading();
            const response = await fetch(DIAGNOSE_ENDPOINT, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ symptoms })
            });

            if (!response.ok) {
                throw new Error('Error en la comunicación con el servidor');
            }

            const data = await response.json();
            displayDiagnosis(data);
        } catch (error) {
            console.error('Error:', error);
            alert('Ocurrió un error al procesar tu solicitud. Por favor, intenta de nuevo.');
        } finally {
            hideLoading();
        }
    });

    // Manejar clic en el botón de historial
    showHistoryBtn.addEventListener('click', async () => {
        try {
            if (historyList.classList.contains('hidden')) {
                historyFilters.classList.remove('hidden');
                historyList.classList.remove('hidden');
                showHistoryBtn.textContent = 'Ocultar Historial';
                await loadHistoryPage(1);
            } else {
                historyFilters.classList.add('hidden');
                historyList.classList.add('hidden');
                showHistoryBtn.textContent = 'Ver Historial';
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Error al cargar el historial');
        }
    });

    // Manejar cambios en los filtros
    searchInput.addEventListener('input', debounce(() => applyFilters(), 300));
    severityFilter.addEventListener('change', () => applyFilters());
    dateFilter.addEventListener('change', () => applyFilters());

    // Manejar clic en limpiar filtros
    clearFiltersBtn.addEventListener('click', () => {
        searchInput.value = '';
        severityFilter.value = '';
        dateFilter.value = '';
        currentFilters = {
            search: '',
            severity: '',
            date: ''
        };
        applyFilters();
    });

    // Botones de exportación
    const exportPDFBtn = document.getElementById('exportPDF');
    const exportExcelBtn = document.getElementById('exportExcel');

    // Habilitar botones de exportación cuando se muestra el historial
    showHistoryBtn.addEventListener('click', () => {
        setTimeout(() => {
            if (!historyList.classList.contains('hidden')) {
                exportPDFBtn.disabled = false;
                exportExcelBtn.disabled = false;
            } else {
                exportPDFBtn.disabled = true;
                exportExcelBtn.disabled = true;
            }
        }, 100);
    });

    // Eventos para exportar
    exportPDFBtn.addEventListener('click', exportToPDF);
    exportExcelBtn.addEventListener('click', exportToExcel);
    
    // Botón de notificaciones
    const showNotificationsBtn = document.getElementById('showNotifications');
    if (showNotificationsBtn) {
        showNotificationsBtn.addEventListener('click', function() {
            const notificationsSection = document.getElementById('notificationsSection');
            if (notificationsSection) {
                if (notificationsSection.classList.contains('hidden')) {
                    notificationsSection.classList.remove('hidden');
                    this.textContent = 'Ocultar Notificaciones';
                    loadPendingNotifications(); // Cargar notificaciones cuando se muestra
                } else {
                    notificationsSection.classList.add('hidden');
                    this.textContent = 'Ver Notificaciones';
                }
            }
        });
    }
});

// Función para mostrar/ocultar detalles
async function toggleDetails(id) {
    const card = document.getElementById(`card-${id}`);
    const expandBtn = document.getElementById(`expand-btn-${id}`);
    const detailsDiv = card.querySelector('.diagnosis-details');

    if (detailsDiv) {
        // Si ya existen los detalles, solo alternar visibilidad
        detailsDiv.classList.toggle('hidden');
        expandBtn.textContent = detailsDiv.classList.contains('hidden') ? 'Expandir' : 'Contraer';
        return;
    }

    try {
        showLoading();
        // Obtener el diagnóstico completo y las notas
        const [diagnosisResponse, notesResponse] = await Promise.all([
            fetch(`${HISTORY_ENDPOINT}/${id}`),
            fetch(`${HISTORY_ENDPOINT}/${id}/notes`)
        ]);

        if (!diagnosisResponse.ok) throw new Error('Error al obtener el diagnóstico');
        if (!notesResponse.ok) throw new Error('Error al obtener las notas');

        const diagnosis = await diagnosisResponse.json();
        const notesData = await notesResponse.json();
        const notes = Array.isArray(notesData.notes) ? notesData.notes : [];

        // Crear el div de detalles
        const details = document.createElement('div');
        details.className = 'diagnosis-details';
        details.style.marginTop = '1rem';
        details.style.padding = '1rem';
        details.style.backgroundColor = '#f8f9fa';
        details.style.borderRadius = '4px';

        // Agregar sección de detalles del diagnóstico
        details.innerHTML = `
            <div class="diagnosis-full-details">
                <h4>Detalles del Diagnóstico</h4>
                <div class="diagnosis-info" style="margin-bottom: 1rem;">
                    <p><strong>Descripción:</strong> ${diagnosis.description || 'No disponible'}</p>
                    <p><strong>Síntomas:</strong> ${diagnosis.symptoms || diagnosis.user_input || 'No especificados'}</p>
                    <p><strong>Gravedad:</strong> <span class="severity-badge ${diagnosis.severity || 'media'}">${(diagnosis.severity || 'media').toUpperCase()}</span></p>
                    <p><strong>Estado:</strong> ${diagnosis.status || 'active'}</p>
                    <p><strong>Fecha de creación:</strong> ${new Date(diagnosis.created_at).toLocaleString()}</p>
                </div>
                
                <div class="recommendations-section" style="margin-bottom: 1rem;">
                    <h5>Recomendaciones</h5>
                    <ul style="margin: 0.5rem 0; padding-left: 1rem;">
                        ${(Array.isArray(diagnosis.recommendations) ? diagnosis.recommendations : []).map(rec => `<li>${rec}</li>`).join('')}
                    </ul>
                </div>
            </div>
            
            <div class="notes-section">
                <h4>Notas</h4>
                <div class="notes-list">
                    ${Array.isArray(notes) ? notes.map(note => `
                        <div class="note" style="margin-bottom: 0.5rem; padding: 0.5rem; background-color: white; border-radius: 4px;">
                            <div style="display: flex; justify-content: space-between; align-items: center;">
                                <span>${note.note_text || note.content}</span>
                                <button
                                    onclick="deleteNote(${id}, ${note.id})"
                                    class="btn-danger"
                                    style="padding: 0.25rem 0.5rem; font-size: 0.8rem;"
                                >Eliminar</button>
                            </div>
                            <div style="font-size: 0.8rem; color: #666;">
                                ${new Date(note.created_at).toLocaleString()}
                            </div>
                        </div>
                    `).join('') : '<p>No hay notas para este diagnóstico</p>'}
                </div>
                <div class="add-note" style="margin-top: 1rem;">
                    <textarea
                        id="note-input-${id}"
                        placeholder="Agregar una nota..."
                        style="width: 100%; padding: 0.5rem; margin-bottom: 0.5rem;"
                    ></textarea>
                    <button
                        onclick="addNote(${id})"
                        class="btn-primary"
                        style="padding: 0.5rem 1rem;"
                    >Agregar Nota</button>
                </div>
            </div>
        `;

        // Agregar los detalles al card
        card.querySelector('.diagnosis-body').appendChild(details);
        expandBtn.textContent = 'Contraer';
    } catch (error) {
        console.error('Error:', error);
        alert('Error al cargar los detalles del diagnóstico');
    } finally {
        hideLoading();
    }
}

// Función para agregar una nota
async function addNote(diagnosisId) {
    const noteInput = document.getElementById(`note-input-${diagnosisId}`);
    const content = noteInput.value.trim();
    
    if (!content) {
        alert('Por favor, escribe una nota');
        return;
    }

    try {
        showLoading();
        const response = await fetch(`${HISTORY_ENDPOINT}/${diagnosisId}/notes`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ note: content })
        });

        if (!response.ok) throw new Error('Error al agregar la nota');

        // Limpiar el input y recargar los detalles
        noteInput.value = '';
        await toggleDetails(diagnosisId);
    } catch (error) {
        console.error('Error:', error);
        alert('Error al agregar la nota');
    } finally {
        hideLoading();
    }
}

// Función para eliminar una nota
async function deleteNote(diagnosisId, noteId) {
    if (!confirm('¿Estás seguro de que deseas eliminar esta nota?')) {
        return;
    }

    try {
        showLoading();
        const response = await fetch(`${HISTORY_ENDPOINT}/${diagnosisId}/notes/${noteId}`, {
            method: 'DELETE'
        });

        if (!response.ok) throw new Error('Error al eliminar la nota');

        // Recargar los detalles
        await toggleDetails(diagnosisId);
    } catch (error) {
        console.error('Error:', error);
        alert('Error al eliminar la nota');
    } finally {
        hideLoading();
    }
}

// Funciones de exportación
async function exportToPDF() {
    try {
        showLoading();
        // Obtener todos los registros del historial (todas las páginas)
        const allHistory = await fetchAllHistory();
        if (!allHistory || allHistory.items.length === 0) {
            alert('No hay datos para exportar');
            return;
        }

        // Usar la librería jsPDF (que se carga desde CDN)
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();

        // Título del documento
        doc.setFontSize(18);
        doc.text('Historial Médico - MediAssist IA', 20, 20);
        doc.setFontSize(12);
        doc.text(`Fecha de exportación: ${new Date().toLocaleString()}`, 20, 30);
        doc.line(20, 35, 190, 35); // Línea divisoria

        let yPos = 45;
        const pageHeight = doc.internal.pageSize.height;
        const lineHeight = 10;

        // Agregar cada diagnóstico al PDF
        for (const item of allHistory.items) {
            if (yPos > pageHeight - 40) { // Cambiar de página si es necesario
                doc.addPage();
                yPos = 20;
            }

            doc.setFontSize(14);
            doc.text(`Diagnóstico: ${item.diagnosis || 'No disponible'}`, 20, yPos);
            yPos += lineHeight;

            doc.setFontSize(12);
            doc.text(`Síntomas: ${item.symptoms || item.user_input || 'No especificados'}`, 20, yPos);
            yPos += lineHeight;

            doc.text(`Gravedad: ${item.severity || 'media'}`, 20, yPos);
            yPos += lineHeight;

            doc.text(`Fecha: ${new Date(item.created_at).toLocaleString()}`, 20, yPos);
            yPos += lineHeight;

            if (item.recommendations && item.recommendations.length > 0) {
                doc.text('Recomendaciones:', 20, yPos);
                yPos += lineHeight;
                for (const rec of item.recommendations) {
                    doc.text(`• ${rec}`, 25, yPos);
                    yPos += lineHeight;
                    if (yPos > pageHeight - 40) { // Cambiar de página si es necesario
                        doc.addPage();
                        yPos = 20;
                    }
                }
            }

            yPos += lineHeight; // Espacio entre diagnósticos
        }

        // Guardar el PDF
        doc.save(`historial_medico_${new Date().toISOString().slice(0, 10)}.pdf`);
    } catch (error) {
        console.error('Error al exportar a PDF:', error);
        alert('Error al exportar a PDF');
    } finally {
        hideLoading();
    }
}

async function exportToExcel() {
    try {
        showLoading();
        // Obtener todos los registros del historial (todas las páginas)
        const allHistory = await fetchAllHistory();
        if (!allHistory || allHistory.items.length === 0) {
            alert('No hay datos para exportar');
            return;
        }

        // Crear un libro de trabajo de Excel
        const wb = XLSX.utils.book_new();
        const wsData = [];

        // Encabezados
        wsData.push([
            'ID', 'Diagnóstico', 'Síntomas', 'Gravedad', 'Fecha', 'Estado', 'Recomendaciones'
        ]);

        // Agregar datos
        for (const item of allHistory.items) {
            const recommendations = Array.isArray(item.recommendations) ? item.recommendations.join('; ') : '';
            wsData.push([
                item.id,
                item.diagnosis || '',
                item.symptoms || item.user_input || '',
                item.severity || 'media',
                new Date(item.created_at).toLocaleString(),
                item.status || 'active',
                recommendations
            ]);
        }

        // Crear hoja de cálculo
        const ws = XLSX.utils.aoa_to_sheet(wsData);
        XLSX.utils.book_append_sheet(wb, ws, 'Historial Médico');

        // Guardar archivo
        XLSX.writeFile(wb, `historial_medico_${new Date().toISOString().slice(0, 10)}.xlsx`);
    } catch (error) {
        console.error('Error al exportar a Excel:', error);
        alert('Error al exportar a Excel');
    } finally {
        hideLoading();
    }
}

async function fetchAllHistory() {
    // Obtener la primera página para ver cuántas páginas hay
    const firstPageResponse = await fetch(`${HISTORY_ENDPOINT}?page=1&limit=100`);
    if (!firstPageResponse.ok) throw new Error('Error al obtener el historial');
    const firstPage = await firstPageResponse.json();
    
    if (firstPage.pagination.pages <= 1) {
        return firstPage; // Solo hay una página
    }

    // Obtener todas las páginas
    const allItems = [...firstPage.items];
    for (let page = 2; page <= firstPage.pagination.pages; page++) {
        const response = await fetch(`${HISTORY_ENDPOINT}?page=${page}&limit=10`);
        if (!response.ok) throw new Error(`Error al obtener la página ${page}`);
        const data = await response.json();
        allItems.push(...data.items);
    }

    return {
        items: allItems,
        pagination: firstPage.pagination
    };
}

// Hacer funciones globales disponibles
window.loadHistoryPage = loadHistoryPage;
window.showLoading = showLoading;
window.hideLoading = hideLoading;
window.toggleDetails = toggleDetails;
window.addNote = addNote;
window.deleteNote = deleteNote;
window.exportToPDF = exportToPDF;
window.exportToExcel = exportToExcel;
// Funciones de notificaciones y recordatorios

// Función para inicializar el sistema de notificaciones
function initNotifications() {
    // Cargar notificaciones pendientes al iniciar
    loadPendingNotifications();
    
    // Configurar verificación periódica de recordatorios (cada minuto)
    setInterval(checkMedicationReminders, 60000);
}

// Función para cargar notificaciones pendientes
function loadPendingNotifications() {
    try {
        // Cargar recordatorios de medicamentos programados
        loadMedicationReminders();
        
        // Cargar seguimiento de diagnósticos importantes
        loadFollowUpReminders();
    } catch (error) {
        console.error('Error al cargar notificaciones pendientes:', error);
    }
}

// Función para cargar recordatorios de medicamentos
function loadMedicationReminders() {
    // Obtener recordatorios de medicamentos del localStorage
    const reminders = JSON.parse(localStorage.getItem('medicationReminders') || '[]');
    const now = new Date();
    
    // Filtrar recordatorios activos y próximos
    const activeReminders = reminders.filter(reminder => {
        const reminderTime = new Date(reminder.time);
        // Mostrar recordatorios para hoy o en el futuro inmediato
        return reminderTime >= now || 
               reminderTime.toDateString() === now.toDateString();
    });
    
    // Mostrar notificaciones de medicamentos
    displayMedicationNotifications(activeReminders);
}

// Función para cargar seguimiento de diagnósticos importantes
function loadFollowUpReminders() {
    // Obtener diagnósticos del historial para identificar los que requieren seguimiento
    // Esto se haría normalmente con una llamada API, pero por ahora usaremos localStorage
    const followUpItems = JSON.parse(localStorage.getItem('followUpItems') || '[]');
    const now = new Date();
    
    // Filtrar items que requieren seguimiento hoy o en el futuro inmediato
    const followUpDue = followUpItems.filter(item => {
        const followUpTime = new Date(item.followUpDate);
        return followUpTime <= now && !item.completed;
    });
    
    // Mostrar notificaciones de seguimiento
    displayFollowUpNotifications(followUpDue);
}

// Función para mostrar notificaciones de medicamentos
function displayMedicationNotifications(reminders) {
    const notificationsList = document.getElementById('notificationsList');
    if (!notificationsList) return;
    
    // Limpiar notificaciones previas
    notificationsList.innerHTML = '';
    
    if (reminders.length === 0) {
        notificationsList.innerHTML = '<p>No hay recordatorios de medicamentos programados</p>';
        return;
    }
    
    reminders.forEach(reminder => {
        const notificationElement = createNotificationElement({
            id: 'med-' + reminder.id,
            type: 'medication',
            title: 'Recordatorio de Medicamento: ' + reminder.medicationName,
            content: 'Debe tomar: ' + reminder.dosage + ' ' + reminder.frequency,
            time: new Date(reminder.time).toLocaleString(),
            severity: reminder.severity || 'medium'
        });
        notificationsList.appendChild(notificationElement);
    });
}

// Función para mostrar notificaciones de seguimiento
function displayFollowUpNotifications(items) {
    const notificationsList = document.getElementById('notificationsList');
    if (!notificationsList) return;
    
    // Si no hay elementos de seguimiento, no hacer nada (dejar las notificaciones de medicamentos)
    if (items.length === 0) return;
    
    items.forEach(item => {
        const notificationElement = createNotificationElement({
            id: 'followup-' + item.id,
            type: 'followup',
            title: 'Seguimiento de Diagnóstico: ' + item.diagnosis,
            content: 'Requiere seguimiento: ' + item.description,
            time: new Date(item.followUpDate).toLocaleString(),
            severity: item.severity || 'high'
        });
        notificationsList.appendChild(notificationElement);
    });
}

// Función para crear un elemento de notificación
function createNotificationElement(notification) {
    const notificationDiv = document.createElement('div');
    notificationDiv.className = 'notification-item ' + notification.severity + '-severity';
    notificationDiv.id = notification.id;
    
    notificationDiv.innerHTML = '<div class="notification-header">' +
        '<div class="notification-title">' + notification.title + '</div>' +
        '<div class="notification-time">' + notification.time + '</div>' +
        '</div>' +
        '<div class="notification-content">' + notification.content + '</div>' +
        '<div class="notification-actions">' +
        '<button class="btn-primary" onclick="markNotificationDone(\'' + notification.id + '\', \'' + notification.type + '\')">Hecho</button>' +
        '<button class="btn-secondary" onclick="snoozeNotification(\'' + notification.id + '\', \'' + notification.type + '\')">Posponer</button>' +
        '</div>';
    
    return notificationDiv;
}

// Función para marcar una notificación como hecha
function markNotificationDone(notificationId, type) {
    if (type === 'medication') {
        // Actualizar el recordatorio de medicamento
        const reminders = JSON.parse(localStorage.getItem('medicationReminders') || '[]');
        const updatedReminders = reminders.filter(r => 'med-' + r.id !== notificationId);
        localStorage.setItem('medicationReminders', JSON.stringify(updatedReminders));
    } else if (type === 'followup') {
        // Marcar el item de seguimiento como completado
        const items = JSON.parse(localStorage.getItem('followUpItems') || '[]');
        const updatedItems = items.map(item => {
            if ('followup-' + item.id === notificationId) {
                return { ...item, completed: true };
            }
            return item;
        });
        localStorage.setItem('followUpItems', JSON.stringify(updatedItems));
    }
    
    // Remover la notificación del DOM
    const notificationElement = document.getElementById(notificationId);
    if (notificationElement) {
        notificationElement.remove();
    }
}

// Función para posponer una notificación (solo para medicamentos)
function snoozeNotification(notificationId, type) {
    if (type === 'medication') {
        // Posponer el recordatorio 1 hora
        const reminders = JSON.parse(localStorage.getItem('medicationReminders') || '[]');
        const reminderIndex = reminders.findIndex(r => 'med-' + r.id === notificationId);
        if (reminderIndex !== -1) {
            const reminder = reminders[reminderIndex];
            const newTime = new Date(new Date(reminder.time).getTime() + 60 * 1000); // +1 hora
            reminder.time = newTime.toISOString();
            reminders[reminderIndex] = reminder;
            localStorage.setItem('medicationReminders', JSON.stringify(reminders));
        }
    }
    // Para seguimiento, no se permite posponer, solo marcar como completado
    if (type === 'followup') {
        markNotificationDone(notificationId, type);
    }
}

// Función para verificar recordatorios de medicamentos
function checkMedicationReminders() {
    const reminders = JSON.parse(localStorage.getItem('medicationReminders') || '[]');
    const now = new Date();
    const dueReminders = reminders.filter(reminder => {
        const reminderTime = new Date(reminder.time);
        // Considerar recordatorios que son ahora o que se perdieron en los últimos 10 minutos
        return Math.abs(reminderTime - now) < 10 * 60 * 1000; // 10 minutos de margen
    });
    
    if (dueReminders.length > 0) {
        // Mostrar notificación en el sistema
        showSystemNotification('Tiene ' + dueReminders.length + ' recordatorio(s) de medicamento pendiente(s)');
    }
}

// Función para mostrar notificación del sistema
function showSystemNotification(message) {
    // Verificar si el navegador soporta notificaciones
    if ('Notification' in window) {
        // Solicitar permiso si es necesario
        if (Notification.permission === 'granted') {
            new Notification(message);
        } else if (Notification.permission !== 'denied') {
            Notification.requestPermission().then(permission => {
                if (permission === 'granted') {
                    new Notification(message);
                }
            });
        }
    }
}

// Función para agregar un recordatorio de medicamento
function addMedicationReminder(medicationName, dosage, frequency, time, severity = 'medium') {
    const reminders = JSON.parse(localStorage.getItem('medicationReminders') || '[]');
    const newReminder = {
        id: Date.now(),
        medicationName,
        dosage: dosage || 'Cantidad no especificada',
        frequency: frequency || 'Frecuencia no especificada',
        time: time instanceof Date ? time.toISOString() : time,
        severity
    };
    reminders.push(newReminder);
    localStorage.setItem('medicationReminders', JSON.stringify(reminders));
    return newReminder;
}

// Función para agregar un item de seguimiento
function addFollowUpItem(diagnosis, description, followUpDate, severity = 'high') {
    const items = JSON.parse(localStorage.getItem('followUpItems') || '[]');
    const newItem = {
        id: Date.now(),
        diagnosis: diagnosis || 'Diagnóstico no especificado',
        description: description || 'Sin descripción',
        followUpDate: followUpDate instanceof Date ? followUpDate.toISOString() : followUpDate,
        severity,
        completed: false
    };
    items.push(newItem);
    localStorage.setItem('followUpItems', JSON.stringify(items));
    return newItem;
}

// Función para mostrar/ocultar la sección de notificaciones
function toggleNotifications() {
    const notificationsSection = document.getElementById('notificationsSection');
    const notificationsBtn = document.getElementById('showNotifications'); // Asumiendo que agregaremos este botón
    
    if (notificationsSection) {
        if (notificationsSection.classList.contains('hidden')) {
            notificationsSection.classList.remove('hidden');
            loadPendingNotifications(); // Cargar notificaciones cuando se muestra
        } else {
            notificationsSection.classList.add('hidden');
        }
    }
}

// Inicializar el sistema de notificaciones cuando se carga el script
document.addEventListener('DOMContentLoaded', initNotifications);

// Agregar evento para el botón de agregar notificación
document.addEventListener('DOMContentLoaded', () => {
    const addNotificationBtn = document.getElementById('addNotificationBtn');
    if (addNotificationBtn) {
        addNotificationBtn.addEventListener('click', function() {
            const type = document.getElementById('notificationType').value;
            const name = document.getElementById('medicationName').value.trim();
            const time = document.getElementById('notificationTime').value;
            const severity = document.getElementById('notificationSeverity').value;
            
            if (!name || !time) {
                alert('Por favor, complete todos los campos obligatorios');
                return;
            }
            
            if (type === 'medication') {
                const dosage = document.getElementById('medicationDosage').value.trim();
                if (!dosage) {
                    alert('Por favor, especifique la dosis y frecuencia');
                    return;
                }
                addMedicationReminder(name, dosage, dosage, new Date(time), severity);
            } else if (type === 'followup') {
                const description = document.getElementById('followUpDescription').value.trim();
                if (!description) {
                    alert('Por favor, especifique la descripción del seguimiento');
                    return;
                }
                addFollowUpItem(name, description, new Date(time), severity);
            }
            
            // Limpiar el formulario
            document.getElementById('medicationName').value = '';
            document.getElementById('medicationDosage').value = '';
            document.getElementById('followUpDescription').value = '';
            document.getElementById('notificationTime').value = '';
            
            // Recargar las notificaciones
            loadPendingNotifications();
            alert('Recordatorio agregado exitosamente');
        });
    }
    
    // Agregar evento para cambiar visibilidad de campos según el tipo de notificación
    const notificationType = document.getElementById('notificationType');
    if (notificationType) {
        notificationType.addEventListener('change', function() {
            const medicationFields = document.getElementById('dosageFrequencyContainer');
            const followupFields = document.getElementById('followUpDescriptionContainer');
            
            if (this.value === 'medication') {
                medicationFields.classList.remove('hidden');
                followupFields.classList.add('hidden');
            } else if (this.value === 'followup') {
                medicationFields.classList.add('hidden');
                followupFields.classList.remove('hidden');
            }
        });
    }
});

// Hacer funciones globales disponibles
window.loadHistoryPage = loadHistoryPage;
window.showLoading = showLoading;
window.hideLoading = hideLoading;
window.toggleDetails = toggleDetails;
window.addNote = addNote;
window.deleteNote = deleteNote;
window.exportToPDF = exportToPDF;
window.exportToExcel = exportToExcel;
window.initNotifications = initNotifications;
window.addMedicationReminder = addMedicationReminder;
window.addFollowUpItem = addFollowUpItem;
window.toggleNotifications = toggleNotifications;