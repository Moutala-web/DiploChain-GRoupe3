// --- CONFIGURATION INITIALE ---
window.onload = function() {
    // Charge les données de test au premier lancement si le registre est vide
    if (!localStorage.getItem('registre_uts')) {
        const initialData = [{
            hash: "8f969d519b5d84d50596162391295240c0612999081e628468305c4873995133",
            matricule: "UTS-2026-001",
            nom: "SAWADOGO MOUTALA",
            diplome: "LICENCE",
            filiere: "Télécommunications",
            mention: "TRES-BIEN",
            annee: "2025-2026",
            timestamp: "01/05/2026"
        }];
        localStorage.setItem('registre_uts', JSON.stringify(initialData));
    }
    // Initialise le tableau de bord dès le chargement
    updateDashboard();
};

// --- NAVIGATION PRINCIPALE ---
function showPortal(portalId) {
    document.getElementById('hero-selection').style.display = 'none';
    document.querySelectorAll('.portal-section').forEach(s => s.style.display = 'none');
    
    const target = document.getElementById('portal-' + portalId);
    if (target) {
        target.style.display = 'flex';
        // Par défaut, on affiche l'onglet "Émettre" quand on entre dans le portail établissement
        if(portalId === 'etablissement') {
            showSubPage('emettre');
        }
    }
}

function goHome() {
    document.getElementById('hero-selection').style.display = 'block';
    document.querySelectorAll('.portal-section').forEach(s => s.style.display = 'none');
}

// --- NAVIGATION INTERNE (SIDEBAR) ---
function showSubPage(pageId) {
    // Masquer les sous-sections
    document.getElementById('sub-dashboard').style.display = 'none';
    document.getElementById('sub-emettre').style.display = 'none';

    // Afficher la section demandée
    const target = document.getElementById('sub-' + pageId);
    if (target) {
        target.style.display = 'block';
    }

    // Rafraîchir les données si on va sur le dashboard
    if (pageId === 'dashboard') {
        updateDashboard();
    }
}

// --- MISE À JOUR DU TABLEAU DE BORD ---
function updateDashboard() {
    const registre = JSON.parse(localStorage.getItem('registre_uts')) || [];
    
    // Mise à jour du compteur global
    const countElement = document.getElementById('count-certif');
    if (countElement) countElement.innerText = registre.length;

    // Mise à jour de la liste d'activités récentes
    const list = document.getElementById('activity-list');
    if (list) {
        list.innerHTML = "";
        // On affiche les 5 dernières entrées
        registre.slice(-5).reverse().forEach(d => {
            const li = document.createElement('li');
            li.className = "activity-item"; // Tu peux styliser cette classe en CSS
            li.style.padding = "12px";
            li.style.borderBottom = "1px solid #edf2f7";
            li.innerHTML = `
                <strong>${d.nom}</strong> 
                <span style="font-size: 0.85em; color: #64748b;">(${d.diplome} - ${d.filiere})</span>
                <div style="font-size: 0.75em; color: var(--primary-blue); font-family: monospace;">
                    Hash: ${d.hash.substring(0, 32)}...
                </div>
            `;
            list.appendChild(li);
        });
    }
}

// --- LOGIQUE MÉTIER : CERTIFICATION ---
function certifierDiplome() {
    // Récupération des valeurs (Input et Select)
    const data = {
        nom: document.getElementById('nom').value.trim(),
        matricule: document.getElementById('matricule').value.trim(),
        diplome: document.getElementById('diplome_type').value,
        filiere: document.getElementById('filiere').value.trim(),
        mention: document.getElementById('mention').value,
        annee: document.getElementById('annee').value.trim(),
        date_soutenance: document.getElementById('date_soutenance').value
    };

    // Validation stricte
    if (!data.nom || !data.matricule || !data.diplome || !data.filiere || !data.mention) {
        return alert("Veuillez remplir tous les champs marqués d'une étoile (*)");
    }

    // Génération du Hash SHA-256 (Identité numérique unique du diplôme)
    // On concatène les données clés pour créer une empreinte unique
    const rawString = `${data.matricule}-${data.nom}-${data.diplome}-${data.annee}`.toUpperCase();
    const hash = CryptoJS.SHA256(rawString).toString();

    // Sauvegarde dans le registre local (Simulation Ledger)
    let registre = JSON.parse(localStorage.getItem('registre_uts')) || [];
    
    // Vérifier si le diplôme n'est pas déjà enregistré (doublon)
    if (registre.some(d => d.hash === hash)) {
        return alert("Erreur : Ce diplôme a déjà été certifié sur la blockchain.");
    }

    registre.push({ ...data, hash, timestamp: new Date().toLocaleDateString('fr-FR') });
    localStorage.setItem('registre_uts', JSON.stringify(registre));

    // Affichage du résultat avec succès
    const resultDiv = document.getElementById('certif-result');
    resultDiv.style.display = "block";
    resultDiv.style.borderLeft = "5px solid #10b981";
    resultDiv.innerHTML = `
        <h4 style="color: #10b981; margin: 0;">✅ Certification réussie</h4>
        <p style="font-size: 0.9em; margin: 10px 0;">Le diplôme de <strong>${data.nom}</strong> est désormais ancré.</p>
        <code style="word-break: break-all; font-size: 0.8em; background: #f1f5f9; padding: 5px;">ID: ${hash}</code>
    `;
    
    // Réinitialisation du formulaire pour le prochain étudiant
    document.getElementById('nom').value = "";
    document.getElementById('matricule').value = "";
    document.getElementById('filiere').value = "";
    document.getElementById('annee').value = "";
    document.getElementById('diplome_type').selectedIndex = 0;
    document.getElementById('mention').selectedIndex = 0;
}
function genererCertificat() {
    const matricule = document.getElementById('matriculeInput').value.trim();
    const display = document.getElementById('diplome-display');
    const registre = JSON.parse(localStorage.getItem('registre_uts')) || [];
    
    const etudiant = registre.find(d => d.matricule === matricule);

    if (etudiant) {
        display.style.display = "block";
        display.innerHTML = `
            <div id="print-area" style="text-align: center;">
                <h2 style="color: #5b21b6; margin-bottom: 5px;">CERTIFICAT DE RÉUSSITE</h2>
                <p style="font-size: 0.9em; color: #6b7280;">Université Thomas SANKARA</p>
                <hr style="border: 0; border-top: 1px solid #ddd; margin: 15px 0;">
                <p>Félicitations à <strong>${etudiant.nom}</strong></p>
                <p>Pour l'obtention du diplôme de :</p>
                <h3 style="margin: 10px 0;">${etudiant.diplome} en ${etudiant.filiere}</h3>
                <p>Mention : <strong>${etudiant.mention}</strong></p>
                
                <!-- Zone QR Code -->
                <div id="qrcode" style="display: flex; justify-content: center; margin: 20px 0;"></div>
                
                <p style="font-size: 0.7em; color: #94a3b8; word-break: break-all;">
                    Preuve Blockchain (Hash) :<br>${etudiant.hash}
                </p>
                <button onclick="window.print()" style="margin-top:10px; cursor:pointer; padding: 5px 10px;">🖨 Imprimer</button>
            </div>
        `;

        // Générer le QR Code qui contient le Hash pour vérification rapide
        new QRCode(document.getElementById("qrcode"), {
            text: etudiant.hash,
            width: 128,
            height: 128
        });
    } else {
        alert("Matricule non trouvé dans la base DiploChain.");
    }
}

// --- LOGIQUE MÉTIER : VÉRIFICATION RECRUTEUR ---
function verifierDiplome() {
    const input = document.getElementById('verifyInput').value.trim();
    const display = document.getElementById('status-display');
    const registre = JSON.parse(localStorage.getItem('registre_uts')) || [];
    
    if (!input) return alert("Veuillez entrer un Hash à vérifier.");

    const found = registre.find(d => d.hash === input);
    display.style.display = "block";
    
    if (found) {
        display.innerHTML = `
            <div style="background: #ecfdf5; border: 1px solid #10b981; padding: 20px; border-radius: 8px;">
                <h3 style="color: #047857; margin-top: 0;">✔ DIPLÔME AUTHENTIQUE</h3>
                <hr style="border: 0; border-top: 1px solid #10b981; margin: 10px 0;">
                <p style="text-align: left;"><strong>Étudiant :</strong> ${found.nom}</p>
                <p style="text-align: left;"><strong>Diplôme :</strong> ${found.diplome}</p>
                <p style="text-align: left;"><strong>Filière :</strong> ${found.filiere}</p>
                <p style="text-align: left;"><strong>Mention :</strong> ${found.mention}</p>
                <p style="text-align: left;"><strong>Université :</strong> Thomas SANKARA</p>
                <p style="font-size: 0.8em; color: #6b7280; margin-top: 15px;">Certifié le : ${found.timestamp}</p>
            </div>
        `;
    } else {
        display.innerHTML = `
            <div style="background: #fef2f2; border: 1px solid #ef4444; padding: 20px; border-radius: 8px;">
                <h3 style="color: #b91c1c; margin-top: 0;">✘ DOCUMENT NON VALIDE</h3>
                <p>Aucune correspondance trouvée dans le registre DiploChain.</p>
                <p style="font-size: 0.85em;">Attention : Ce document peut être falsifié ou n'a pas encore été certifié.</p>
            </div>
        `;
    }
}