# 🚀 DET Booster – Learn English fast

Application **web installable (PWA)** pour apprendre l'anglais vite et préparer le
**Duolingo English Test (DET)**. Elle marche sur **téléphone (Android / iPhone) et PC**, **même hors ligne**.

## ✨ Fonctions

| Partie | Ce qu'elle fait | Méthode scientifique |
|---|---|---|
| 🧭 Test de niveau | 15 questions adaptatives → niveau CEFR + score DET estimé | Test adaptatif |
| 🃏 Cartes (Words) | 200 mots A1→C1 avec image (emoji), audio, traduction, exemple | Répétition espacée (SM-2) + rappel actif (taper le mot) |
| 🎙️ Shadowing (Speak) | Écouter → répéter → le micro vérifie mot par mot | Shadowing, feedback immédiat |
| 🎯 DET | 11 formats proches du vrai test avec chronomètre : Read and Select, Read and Complete, Listen and Type, Read Aloud, Write/Speak About the Photo, Read Then Write/Speak, Interactive Reading (simplifié), Writing Sample, Speaking Sample | Pratique au format du test, entrelacement |
| 🏁 Mini test blanc | 14 exercices adaptatifs (~35 min ; le vrai DET dure ~1 h), score /160 + 4 sous-scores | Simulation d'examen |
| 📖 Histoires | 8 histoires A1→C1, lecture audio phrase par phrase, chaque mot cliquable → traduction | Input compréhensible |
| 📊 Stats | Score estimé, série 🔥, XP ⭐, temps par jour, vocabulaire maîtrisé | Motivation, suivi |
| 🔔 Rappels | Notifications + rappel quotidien dans le calendrier (.ics) | Habitude quotidienne |

- Interface en anglais **avec traduction française** (désactivable dans ⚙️).
- Voix **américaine** (réglable), vitesse réglable.
- Corrections automatiques de l'écrit et de l'oral **hors ligne** (longueur, connecteurs, vocabulaire, erreurs fréquentes des francophones).
- Progression enregistrée sur l'appareil, avec **export / import** pour passer du téléphone au PC.

> Le score affiché est une **estimation** pour suivre tes progrès, pas un score officiel.
> App indépendante, non affiliée à Duolingo.

## ▶️ Lancer l'app

**En local (PC) :**
```bash
python3 -m http.server 8000
# puis ouvrir http://localhost:8000
```

**En ligne (pour le téléphone) :** après fusion sur `main`, activer
*Settings → Pages → Source : GitHub Actions* dans le dépôt GitHub. Le workflow
`.github/workflows/pages.yml` publie l'app. Ouvre l'adresse sur ton téléphone puis :
- **Android (Chrome)** : menu ⋮ → *Installer l'application*
- **iPhone (Safari)** : Partager ⬆️ → *Sur l'écran d'accueil*

> 🎙️ La reconnaissance vocale marche le mieux dans **Chrome / Edge** et a besoin d'internet.
> Sans elle, l'app propose d'enregistrer ta voix et de t'auto-évaluer.

## 🗂️ Structure

```
index.html            page unique + navigation
css/style.css         design coloré
js/data/vocab.js      200 mots + faux mots (Read and Select)
js/data/content.js    phrases, photos, sujets, textes, histoires, conseils
js/core.js            état, répétition espacée, score, XP, rappels, analyse de texte
js/speech.js          voix (TTS), reconnaissance vocale, enregistrement
js/tasks.js           les 11 exercices DET
js/screens.js         écrans (accueil, cartes, oral, DET, test blanc, histoires, stats, réglages)
js/app.js             routeur, alertes, installation, service worker
sw.js                 mode hors ligne
```

## 🔜 Prochaines étapes possibles
- Correction de l'écrit et de l'oral par IA (clé API nécessaire)
- Plus de mots (liste académique complète) et plus d'histoires
- Synchronisation automatique entre appareils
