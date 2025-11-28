# ⚖️ JuraWortschatz - Vokabeltrainer für angehende Juristen

Ein umfassender, gamifizierter Vokabeltrainer für deutsche Rechtssprache, speziell entwickelt für Abiturienten, die ein Jurastudium anstreben.

![JuraWortschatz Screenshot](screenshot.png)

## 🌟 Features

### 📚 Umfangreicher Wortschatz
- **Gehobenes Deutsch** - Akademisches Vokabular für wissenschaftliches Schreiben
- **Verfassungsrecht** - Grundgesetz, Grundrechte, Staatsorganisation
- **Vertragsrecht** - BGB, Schuldrecht, Vertragstypen
- **Strafrecht** - StGB, Tatbestände, Rechtsfolgen
- **Arbeitsrecht** - Arbeitsverträge, Kündigungsschutz, Tarifrecht
- **Verwaltungsrecht** - VwVfG, Verwaltungsakte, öffentliches Recht
- **Familienrecht** - Ehe, Scheidung, Sorgerecht, Erbrecht

Insgesamt über **500 juristische Fachbegriffe** mit Definitionen, Beispielen und Gesetzesverweisen.

### 🎮 Gamification
- **XP-System** mit Levelaufstieg
- **10 Ränge** von "Rechtsstudent" bis "Volljurist"
- **Tagesserien** (Streaks) zur Motivation
- **Achievements** für Meilensteine
- **Confetti-Animationen** bei Erfolgen

### 📖 Lernmodi
1. **Karteikarten** - Klassisches Lernen mit Flip-Animation
2. **Quiz** - Multiple-Choice-Fragen
3. **Zuordnungsspiel** - Paare finden
4. **Wortliste** - Übersicht aller Begriffe mit Filteroptionen

### 🧠 Spaced Repetition
- Intelligentes Wiederholungssystem
- 5 Meisterungsstufen:
  - 🔴 Neu
  - 🟠 Gesehen  
  - 🟡 Lernend
  - 🟢 Vertraut
  - 🔵 Gemeistert
- Automatische Planung der Wiederholungen

### 📊 Statistiken
- Tägliche Aktivitätsübersicht
- Fortschritt nach Kategorie
- Heatmap der letzten 4 Wochen
- Genauigkeitsstatistik

### ☁️ Cloud-Synchronisation
- Firebase Realtime Database
- Fortschritt wird automatisch gespeichert
- Geräteübergreifend lernen

## 🚀 Installation

### Option 1: Direkt nutzen
1. Klone das Repository:
```bash
git clone https://github.com/dein-username/jura-vokabeltrainer.git
```

2. Öffne `index.html` in deinem Browser

### Option 2: Auf eigenem Server hosten
1. Klone das Repository
2. Hoste die Dateien auf einem Webserver
3. Fertig!

### Option 3: Mit eigenem Firebase
1. Erstelle ein Firebase-Projekt unter [Firebase Console](https://console.firebase.google.com)
2. Aktiviere Realtime Database
3. Ersetze die Firebase-Konfiguration in `app.js`:
```javascript
const firebaseConfig = {
    apiKey: "DEIN-API-KEY",
    authDomain: "DEIN-PROJEKT.firebaseapp.com",
    databaseURL: "https://DEIN-PROJEKT.firebasedatabase.app",
    projectId: "DEIN-PROJEKT",
    storageBucket: "DEIN-PROJEKT.appspot.com",
    messagingSenderId: "DEINE-ID",
    appId: "DEINE-APP-ID"
};
```

## 📁 Dateistruktur

```
jura-vokabeltrainer/
├── index.html      # Hauptdatei
├── styles.css      # Styling
├── app.js          # Anwendungslogik
├── vocabulary.js   # Vokabeldaten
└── README.md       # Diese Datei
```

## ⌨️ Tastaturkürzel

| Taste | Aktion |
|-------|--------|
| `Leertaste` | Karte umdrehen |
| `1` | Bewertung: Nochmal |
| `2` | Bewertung: Schwer |
| `3` | Bewertung: Gut |
| `4` | Bewertung: Leicht |
| `S` | Überspringen |

## 🎯 Für mehrere Schüler

Um den Trainer für verschiedene Schüler zu nutzen, ändere die `STUDENT_ID` in `app.js`:

```javascript
const STUDENT_ID = 'schueler-max-mustermann';
```

Jeder Schüler bekommt so seinen eigenen Fortschritt.

## 🛠️ Anpassung

### Vokabeln hinzufügen
Bearbeite `vocabulary.js` und füge neue Einträge hinzu:

```javascript
{ 
    id: 9999, 
    german: "das Rechtsmittel", 
    definition: "Mittel zur Anfechtung einer Entscheidung", 
    example: "Das Rechtsmittel muss fristgerecht eingelegt werden.", 
    category: "contract",
    legalRef: "§ 511 ZPO"
}
```

### Neue Kategorien
Füge in `vocabulary.js` unter `CATEGORIES` hinzu:

```javascript
'neue-kategorie': {
    id: 'neue-kategorie',
    name: 'Neue Kategorie',
    description: 'Beschreibung der Kategorie',
    icon: '📄',
    color: '#9C27B0',
    lightColor: '#F3E5F5'
}
```

## 📱 Responsives Design

Der Trainer funktioniert auf:
- 💻 Desktop
- 📱 Tablet
- 📱 Smartphone

## 🎨 Technologien

- HTML5
- CSS3 (mit CSS Variables)
- Vanilla JavaScript
- Firebase Realtime Database
- Chart.js für Statistiken
- Canvas Confetti für Animationen
- Google Fonts (Nunito, Baloo 2)

## 📜 Lizenz

MIT License - Frei zur Nutzung und Anpassung.

## 🤝 Beitragen

Pull Requests sind willkommen! Besonders freuen wir uns über:
- Neue juristische Fachbegriffe
- Verbesserungen der Definitionen
- Fehlerkorrekturen
- UI/UX-Verbesserungen

## 👨‍🏫 Erstellt für

Dieses Projekt wurde für einen Schüler der 12. Klasse erstellt, der sich auf ein Jurastudium vorbereitet.

---

**Viel Erfolg beim Lernen! ⚖️📚**
