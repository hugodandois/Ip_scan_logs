# Scanner de Logs IP

Un projet web pour extraire toutes les adresses IP (IPv4 et IPv6) d'un fichier de logs, peu importe le format.

## 🚀 Fonctionnalités

- **Extraction universelle** : Détecte les IPs dans n'importe quel format de logs
- **Support IPv4 et IPv6** : Reconnaissance des deux types d'adresses
- **Interface moderne** : Design responsive et intuitive
- **Statistiques détaillées** : Comptage, IPs les plus fréquentes
- **Recherche et filtrage** : Trouvez rapidement une IP spécifique
- **Copie facile** : Un clic pour copier la liste complète ou une IP individuelle
- **Drag & Drop** : Glissez-déposez vos fichiers directement
- **Mode test** : Testez avec des données d'exemple

## 📁 Structure du projet

```
PROJET_scan_logs/
├── app.py                  # Serveur Flask et logique d'extraction
├── requirements.txt        # Dépendances Python
├── exemple_logs.txt       # Fichier d'exemple pour tester
├── templates/
│   └── index.html         # Interface utilisateur
├── static/
│   ├── style.css          # Styles CSS
│   └── script.js          # JavaScript frontend
└── uploads/               # Dossier pour les fichiers uploadés
```

## 🛠️ Installation et lancement

### Prérequis
- Python 3.7 ou supérieur
- pip (gestionnaire de paquets Python)

### Étapes d'installation

1. **Ouvrir un terminal dans le dossier du projet**
   ```powershell
   cd "C:\Users\Utilisateur\Documents\PROJET_scan_logs"
   ```

2. **Installer les dépendances**
   ```powershell
   pip install -r requirements.txt
   ```

3. **Lancer le serveur**
   ```powershell
   python app.py
   ```

4. **Ouvrir l'application**
   - Ouvrez votre navigateur
   - Allez à : http://127.0.0.1:5000

## 💡 Utilisation

### Upload de fichier
1. Cliquez sur "Choisir un fichier" ou glissez-déposez votre fichier .txt ou .log
2. Cliquez sur "Scanner le fichier"
3. Consultez les résultats avec statistiques détaillées

### Mode test
- Cliquez sur "Tester avec un exemple" pour voir le scanner en action avec des données de démonstration

### Fonctionnalités avancées
- **Recherche** : Utilisez la barre de recherche pour filtrer les IPs
- **Copie** : Cliquez sur une IP pour la copier, ou sur "Copier la liste" pour tout copier
- **Statistiques** : Voyez le nombre total d'IPs, IPv4/IPv6, et les plus fréquentes

## 🔍 Formats de logs supportés

Le scanner reconnaît les IPs dans tous types de logs :
- **Apache/Nginx** : Logs d'accès web classiques
- **Système** : Logs syslog, auth.log, etc.
- **Firewall** : iptables, pfSense, etc.
- **Applications** : Logs d'applications custom
- **Sécurité** : Logs d'intrusion, fail2ban, etc.

## 📝 Exemples de formats reconnus

```
# Apache/Nginx
192.168.1.1 - - [25/Dec/2023:10:00:00 +0000] "GET / HTTP/1.1" 200 1234

# Syslog
Dec 25 10:06:33 server sshd[12345]: Failed password for root from 10.0.0.50

# Applications
[ERROR] 2023-12-25 10:02:30 - Failed connection from 172.16.0.100

# IPv6
2001:0db8:85a3:0000:0000:8a2e:0370:7334 - IPv6 connection established

# Firewall
firewall: ACCEPT IN=eth0 OUT= SRC=198.51.100.42 DST=192.168.1.1
```

## 🛡️ Sécurité

- Taille maximum de fichier : 16MB
- Types autorisés : .txt, .log uniquement
- Traitement côté serveur sécurisé
- Pas de stockage permanent des fichiers

## 🐛 Dépannage

### Le serveur ne démarre pas
- Vérifiez que Python est installé : `python --version`
- Vérifiez que Flask est installé : `pip list | findstr Flask`
- Réinstallez les dépendances : `pip install -r requirements.txt`

### Port déjà utilisé
Si le port 5000 est occupé, modifiez la dernière ligne de `app.py` :
```python
app.run(debug=True, host='127.0.0.1', port=5001)  # Changez le port
```

### Problèmes d'encodage
Le scanner gère automatiquement les problèmes d'encodage, mais pour de meilleurs résultats :
- Assurez-vous que vos logs sont en UTF-8
- Évitez les caractères spéciaux dans les noms de fichiers

## 🔧 Personnalisation

### Ajouter de nouveaux formats IP
Modifiez la fonction `extract_ip_addresses()` dans `app.py` pour ajouter de nouveaux patterns regex.

### Modifier l'apparence
Éditez `static/style.css` pour personnaliser le design.

### Ajouter des fonctionnalités
Le code est modulaire et facile à étendre :
- Backend : `app.py` (Flask)
- Frontend : `static/script.js` (JavaScript vanilla)
- Interface : `templates/index.html` (HTML)

## 📊 Statistiques fournies

- **IPs uniques** : Nombre d'adresses distinctes
- **Total occurrences** : Nombre total d'apparitions
- **IPv4/IPv6** : Répartition par type
- **Plus fréquentes** : Top 5 des IPs les plus présentes

## 🎯 Cas d'usage typiques

- **Analyse de sécurité** : Identifier les sources d'attaques
- **Debug réseau** : Tracer les connexions problématiques
- **Audit de logs** : Extraire rapidement les IPs pour analyse
- **Monitoring** : Identifier les clients les plus actifs
- **Investigation** : Corréler les événements par adresse source

---

**Développé avec ❤️ en Python/Flask + HTML/CSS/JS**