# Lyricz Setup Guide 🎵

## Quick Start

### Step 1: Install FFmpeg
**Windows:**
1. Download from: https://www.gyan.dev/ffmpeg/builds/ffmpeg-release-essentials.zip
2. Extract to `C:\ffmpeg`
3. Add `C:\ffmpeg\bin` to System PATH
4. Restart terminal

**Mac:**
```bash
brew install ffmpeg
```

**Linux:**
```bash
sudo apt update
sudo apt install ffmpeg
```

### Step 2: Install Python Dependencies
```bash
pip install Flask flask-cors SpeechRecognition pydub
```

**Note:** If PyAudio fails, skip it - the app will work without it.

### Step 3: Run Backend
```bash
python app.py
```

### Step 4: Open Browser
Visit: `http://localhost:5000`

## Troubleshooting

**"Extraction failed":**
- Make sure backend is running (`python app.py`)
- Check FFmpeg is installed: `ffmpeg -version`
- Ensure internet connection (uses Google Speech API)

**"No speech detected":**
- Audio quality might be low
- Try shorter audio clips (under 2 minutes)
- Manually add lyrics in editor

**PyAudio installation error:**
- Windows: Download wheel from https://www.lfd.uci.edu/~gohlke/pythonlibs/#pyaudio
- Or skip it - app works without PyAudio

## Usage Tips
1. Use clear audio with minimal background noise
2. Shorter clips (30-60 seconds) work best
3. Edit timestamps manually for perfect sync
4. Format: `[00:15] Lyric text here`
