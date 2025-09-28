// Éléments du DOM
const fileInput = document.getElementById('fileInput');
const fileLabel = document.querySelector('.file-label');
const scanBtn = document.querySelector('.scan-btn');
const testBtn = document.getElementById('testBtn');
const loader = document.getElementById('loader');
const results = document.getElementById('results');
const errorMessage = document.getElementById('errorMessage');
const errorText = document.getElementById('errorText');
const uploadForm = document.getElementById('uploadForm');

// Éléments des résultats
const totalUnique = document.getElementById('totalUnique');
const totalOccurrences = document.getElementById('totalOccurrences');
const ipv4Count = document.getElementById('ipv4Count');
const ipv6Count = document.getElementById('ipv6Count');
const frequentIps = document.getElementById('frequentIps');
const frequentList = document.getElementById('frequentList');
const ipList = document.getElementById('ipList');
const copyBtn = document.getElementById('copyBtn');
const searchInput = document.getElementById('searchInput');

let currentIpList = [];

// Initialisation
document.addEventListener('DOMContentLoaded', function() {
    setupEventListeners();
    setupDragAndDrop();
});

function setupEventListeners() {
    // Gestion du changement de fichier
    fileInput.addEventListener('change', handleFileSelect);
    
    // Gestion du formulaire
    uploadForm.addEventListener('submit', handleFormSubmit);
    
    // Bouton de test
    testBtn.addEventListener('click', runTest);
    
    // Copie de la liste
    copyBtn.addEventListener('click', copyIpList);
    
    // Recherche dans la liste
    searchInput.addEventListener('input', filterIpList);
}

function setupDragAndDrop() {
    // Prévenir les comportements par défaut
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        fileLabel.addEventListener(eventName, preventDefaults, false);
        document.body.addEventListener(eventName, preventDefaults, false);
    });
    
    // Highlight lors du drag
    ['dragenter', 'dragover'].forEach(eventName => {
        fileLabel.addEventListener(eventName, highlight, false);
    });
    
    ['dragleave', 'drop'].forEach(eventName => {
        fileLabel.addEventListener(eventName, unhighlight, false);
    });
    
    // Gestion du drop
    fileLabel.addEventListener('drop', handleDrop, false);
}

function preventDefaults(e) {
    e.preventDefault();
    e.stopPropagation();
}

function highlight(e) {
    fileLabel.classList.add('dragover');
}

function unhighlight(e) {
    fileLabel.classList.remove('dragover');
}

function handleDrop(e) {
    const dt = e.dataTransfer;
    const files = dt.files;
    
    if (files.length > 0) {
        fileInput.files = files;
        handleFileSelect();
    }
}

function handleFileSelect() {
    const file = fileInput.files[0];
    if (file) {
        // Vérification du type de fichier
        const allowedTypes = ['text/plain', '.txt', '.log'];
        const fileExtension = file.name.split('.').pop().toLowerCase();
        
        if (!allowedTypes.includes(file.type) && !['txt', 'log'].includes(fileExtension)) {
            showError('Type de fichier non supporté. Utilisez des fichiers .txt ou .log');
            fileInput.value = '';
            scanBtn.disabled = true;
            return;
        }
        
        // Vérification de la taille
        const maxSize = 16 * 1024 * 1024; // 16MB
        if (file.size > maxSize) {
            showError('Fichier trop volumineux. Taille maximum : 16MB');
            fileInput.value = '';
            scanBtn.disabled = true;
            return;
        }
        
        // Mise à jour de l'interface
        updateFileLabel(file.name);
        scanBtn.disabled = false;
        hideError();
    } else {
        resetFileLabel();
        scanBtn.disabled = true;
    }
}

function updateFileLabel(filename) {
    const span = fileLabel.querySelector('span');
    const small = fileLabel.querySelector('small');
    span.textContent = `Fichier sélectionné: ${filename}`;
    small.textContent = 'Cliquez sur "Scanner" pour analyser';
    fileLabel.style.borderColor = 'var(--success-color)';
    fileLabel.style.backgroundColor = '#f0fdf4';
}

function resetFileLabel() {
    const span = fileLabel.querySelector('span');
    const small = fileLabel.querySelector('small');
    span.textContent = 'Choisir un fichier de logs';
    small.textContent = 'Formats supportés: .txt, .log (max 16MB)';
    fileLabel.style.borderColor = 'var(--border-color)';
    fileLabel.style.backgroundColor = '';
}

function handleFormSubmit(e) {
    e.preventDefault();
    
    if (!fileInput.files[0]) {
        showError('Veuillez sélectionner un fichier');
        return;
    }
    
    scanFile(fileInput.files[0]);
}

async function scanFile(file) {
    try {
        showLoader();
        hideError();
        hideResults();
        
        const formData = new FormData();
        formData.append('file', file);
        
        const response = await fetch('/scan', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error || 'Erreur lors du scan');
        }
        
        displayResults(data);
        
    } catch (error) {
        console.error('Erreur:', error);
        showError(error.message || 'Erreur lors du traitement du fichier');
    } finally {
        hideLoader();
    }
}

async function runTest() {
    try {
        showLoader();
        hideError();
        hideResults();
        
        const response = await fetch('/test');
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error || 'Erreur lors du test');
        }
        
        displayResults(data);
        
    } catch (error) {
        console.error('Erreur:', error);
        showError(error.message || 'Erreur lors du test');
    } finally {
        hideLoader();
    }
}

function displayResults(data) {
    const { ip_addresses, stats } = data;
    
    // Mise à jour des statistiques
    totalUnique.textContent = stats.total_unique || 0;
    totalOccurrences.textContent = stats.total_occurrences || 0;
    ipv4Count.textContent = stats.ipv4_count || 0;
    ipv6Count.textContent = stats.ipv6_count || 0;
    
    // Affichage des IPs les plus fréquentes
    if (stats.most_frequent && stats.most_frequent.length > 0) {
        displayFrequentIps(stats.most_frequent);
        frequentIps.classList.remove('hidden');
    } else {
        frequentIps.classList.add('hidden');
    }
    
    // Affichage de la liste complète
    currentIpList = ip_addresses || [];
    displayIpList(currentIpList);
    
    // Affichage de la section résultats
    showResults();
}

function displayFrequentIps(frequentList) {
    const container = document.getElementById('frequentList');
    container.innerHTML = '';
    
    frequentList.forEach(([ip, count]) => {
        const item = document.createElement('div');
        item.className = 'frequent-item';
        item.innerHTML = `
            <span class="frequent-ip">${ip}</span>
            <span class="frequent-count">${count}</span>
        `;
        container.appendChild(item);
    });
}

function displayIpList(ips) {
    ipList.innerHTML = '';
    
    if (ips.length === 0) {
        ipList.innerHTML = '<div class="ip-item">Aucune adresse IP trouvée</div>';
        return;
    }
    
    // Suppression des doublons pour l'affichage
    const uniqueIps = [...new Set(ips)];
    
    uniqueIps.forEach(ip => {
        const item = document.createElement('div');
        item.className = 'ip-item';
        item.textContent = ip;
        
        // Ajout du clic pour copier
        item.addEventListener('click', () => copyToClipboard(ip));
        item.title = 'Cliquer pour copier';
        
        ipList.appendChild(item);
    });
}

function filterIpList() {
    const query = searchInput.value.toLowerCase().trim();
    const items = ipList.querySelectorAll('.ip-item');
    
    items.forEach(item => {
        const ip = item.textContent.toLowerCase();
        const matches = ip.includes(query);
        
        item.style.display = matches ? 'block' : 'none';
        
        if (matches && query) {
            item.classList.add('highlighted');
        } else {
            item.classList.remove('highlighted');
        }
    });
}

async function copyIpList() {
    try {
        const uniqueIps = [...new Set(currentIpList)];
        const text = uniqueIps.join('\n');
        
        await navigator.clipboard.writeText(text);
        
        // Feedback visuel
        const originalText = copyBtn.innerHTML;
        copyBtn.innerHTML = '<i class="fas fa-check"></i> Copié !';
        copyBtn.style.backgroundColor = 'var(--success-color)';
        
        setTimeout(() => {
            copyBtn.innerHTML = originalText;
            copyBtn.style.backgroundColor = 'var(--success-color)';
        }, 2000);
        
    } catch (error) {
        console.error('Erreur lors de la copie:', error);
        showError('Impossible de copier dans le presse-papiers');
    }
}

async function copyToClipboard(text) {
    try {
        await navigator.clipboard.writeText(text);
        
        // Feedback visuel temporaire
        const allItems = document.querySelectorAll('.ip-item');
        allItems.forEach(item => {
            if (item.textContent === text) {
                const originalBg = item.style.backgroundColor;
                item.style.backgroundColor = '#dcfce7';
                setTimeout(() => {
                    item.style.backgroundColor = originalBg;
                }, 1000);
            }
        });
        
    } catch (error) {
        console.error('Erreur lors de la copie:', error);
    }
}

function showLoader() {
    loader.classList.remove('hidden');
}

function hideLoader() {
    loader.classList.add('hidden');
}

function showResults() {
    results.classList.remove('hidden');
}

function hideResults() {
    results.classList.add('hidden');
}

function showError(message) {
    errorText.textContent = message;
    errorMessage.classList.remove('hidden');
}

function hideError() {
    errorMessage.classList.add('hidden');
}

// Utilitaires
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Gestion des raccourcis clavier
document.addEventListener('keydown', function(e) {
    // Ctrl+V pour coller un fichier (si supporté par le navigateur)
    if (e.ctrlKey && e.key === 'v' && !e.target.matches('input, textarea')) {
        e.preventDefault();
        // Note: Le collage direct de fichiers n'est pas supporté par tous les navigateurs
    }
    
    // Échap pour fermer les résultats
    if (e.key === 'Escape') {
        if (!results.classList.contains('hidden')) {
            hideResults();
            hideError();
        }
    }
});