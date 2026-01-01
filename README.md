# Lyricz - AI-Powered Lyrics Extractor 🎵✨

Modern Gen-Z vibed lyrics extractor with real-time audio synchronization and animated text display.

## Features
- 🎤 Real speech-to-text extraction from audio files
- ⏱️ Automatic timestamp generation
- ✏️ Editable lyrics with manual timestamp support
- 🎨 Animated word-by-word display synced with music
- 📊 Audio visualizer bars
- 💾 Database caching for faster re-processing
- 🎭 Gen-Z aesthetic with gradient backgrounds and smooth animations

## Setup

### 1. Install Python Dependencies
```bash
pip install -r requirements.txt
```

### 2. Install FFmpeg (Required for audio processing)
**Windows:**
- Download from https://ffmpeg.org/download.html
- Add to PATH

**Mac:**
```bash
brew install ffmpeg
```

**Linux:**
```bash
sudo apt install ffmpeg
```

### 3. Run the Backend
```bash
python app.py
```

### 4. Open the Website
Open `index.html` in your browser or visit `http://localhost:5000`

## Usage
1. Upload an audio file (MP3, WAV, M4A)
2. Wait for automatic lyrics extraction
3. Edit lyrics and add/adjust timestamps
4. Click "Show Lyrics" to see animated display
5. Play music and watch lyrics sync!

## Timestamp Format
```
[00:15] First line of lyrics
[00:30] Second line of lyrics
```

## Tech Stack
- **Backend:** Python Flask + SpeechRecognition
- **Frontend:** Vanilla JavaScript + CSS3 Animations
- **Database:** JSON file storage
- **Audio Processing:** pydub + FFmpeg
