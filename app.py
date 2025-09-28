from flask import Flask, request, render_template, jsonify, flash
import re
import os
from werkzeug.utils import secure_filename
from collections import Counter

app = Flask(__name__)
app.config['SECRET_KEY'] = 'votre_clef_secrete_ici'
app.config['UPLOAD_FOLDER'] = 'uploads'
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size

# Extensions de fichiers autorisées
ALLOWED_EXTENSIONS = {'txt', 'log'}

def allowed_file(filename):
    """Vérifie si l'extension du fichier est autorisée"""
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def extract_ip_addresses(text):
    """
    Extrait toutes les adresses IP (IPv4 et IPv6) d'un texte
    Peu importe le format des logs
    """
    # Pattern pour IPv4 (plus précis)
    ipv4_pattern = r'\b(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\b'
    
    # Pattern pour IPv6 (simplifié)
    ipv6_pattern = r'\b(?:[0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}\b|\b::1\b|\b(?:[0-9a-fA-F]{1,4}:)*::[0-9a-fA-F]{1,4}\b'
    
    # Recherche des IPv4
    ipv4_matches = re.findall(ipv4_pattern, text)
    
    # Recherche des IPv6
    ipv6_matches = re.findall(ipv6_pattern, text)
    
    # Combinaison et suppression des doublons tout en gardant l'ordre
    all_ips = ipv4_matches + ipv6_matches
    unique_ips = []
    seen = set()
    
    for ip in all_ips:
        if ip not in seen:
            unique_ips.append(ip)
            seen.add(ip)
    
    return unique_ips

def analyze_ips(ip_list):
    """Analyse les IPs trouvées et retourne des statistiques"""
    if not ip_list:
        return {}
    
    # Comptage des occurrences
    ip_counter = Counter(ip_list)
    
    # Séparation IPv4/IPv6
    ipv4_count = sum(1 for ip in ip_list if '.' in ip)
    ipv6_count = sum(1 for ip in ip_list if ':' in ip)
    
    return {
        'total_unique': len(set(ip_list)),
        'total_occurrences': len(ip_list),
        'ipv4_count': ipv4_count,
        'ipv6_count': ipv6_count,
        'most_frequent': ip_counter.most_common(5)
    }

@app.route('/')
def index():
    """Page principale"""
    return render_template('index.html')

@app.route('/scan', methods=['POST'])
def scan_logs():
    """Endpoint pour scanner un fichier de logs"""
    try:
        # Vérification qu'un fichier a été envoyé
        if 'file' not in request.files:
            return jsonify({'error': 'Aucun fichier sélectionné'}), 400
        
        file = request.files['file']
        
        # Vérification que le fichier n'est pas vide
        if file.filename == '':
            return jsonify({'error': 'Aucun fichier sélectionné'}), 400
        
        # Vérification de l'extension
        if not allowed_file(file.filename):
            return jsonify({'error': 'Type de fichier non autorisé. Utilisez .txt ou .log'}), 400
        
        # Lecture du contenu du fichier
        content = file.read().decode('utf-8', errors='ignore')
        
        # Extraction des adresses IP
        ip_addresses = extract_ip_addresses(content)
        
        # Analyse des IPs
        stats = analyze_ips(ip_addresses)
        
        # Préparation de la réponse
        response_data = {
            'success': True,
            'filename': file.filename,
            'ip_addresses': ip_addresses,
            'stats': stats
        }
        
        return jsonify(response_data)
        
    except UnicodeDecodeError:
        return jsonify({'error': 'Impossible de lire le fichier. Vérifiez l\'encodage.'}), 400
    except Exception as e:
        return jsonify({'error': f'Erreur lors du traitement: {str(e)}'}), 500

@app.route('/test')
def test_extraction():
    """Endpoint de test avec du contenu d'exemple"""
    sample_logs = """
    192.168.1.1 - - [25/Dec/2023:10:00:00 +0000] "GET / HTTP/1.1" 200 1234
    10.0.0.1 user login successful
    Error from 172.16.0.100: Connection timeout
    2001:0db8:85a3:0000:0000:8a2e:0370:7334 IPv6 connection
    Invalid login attempt from 203.0.113.5
    192.168.1.1 - second access
    """
    
    ip_addresses = extract_ip_addresses(sample_logs)
    stats = analyze_ips(ip_addresses)
    
    return jsonify({
        'success': True,
        'filename': 'test_sample.log',
        'ip_addresses': ip_addresses,
        'stats': stats,
        'sample_content': sample_logs
    })

if __name__ == '__main__':
    # Création du dossier uploads s'il n'existe pas
    os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
    
    # Lancement du serveur
    app.run(debug=True, host='127.0.0.1', port=5000)