from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import speech_recognition as sr
from pydub import AudioSegment
import os
import json
from datetime import datetime
import hashlib

app = Flask(__name__, static_folder='.')
CORS(app)

UPLOAD_FOLDER = 'uploads'
DB_FILE = 'lyrics_db.json'
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

if not os.path.exists(DB_FILE):
    with open(DB_FILE, 'w') as f:
        json.dump({}, f)

def load_db():
    with open(DB_FILE, 'r') as f:
        return json.load(f)

def save_db(data):
    with open(DB_FILE, 'w') as f:
        json.dump(data, f, indent=2)

def get_file_hash(file_path):
    with open(file_path, 'rb') as f:
        return hashlib.md5(f.read()).hexdigest()

def extract_lyrics(audio_path):
    recognizer = sr.Recognizer()
    recognizer.energy_threshold = 300
    recognizer.dynamic_energy_threshold = True
    
    try:
        audio = AudioSegment.from_file(audio_path)
        audio = audio.set_channels(1).set_frame_rate(16000)
        
        chunk_length = 30000
        chunks = [audio[i:i + chunk_length] for i in range(0, len(audio), chunk_length)]
        
        lyrics = []
        
        for i, chunk in enumerate(chunks):
            chunk_path = os.path.join(UPLOAD_FOLDER, f"temp_{i}.wav")
            chunk.export(chunk_path, format="wav")
            
            try:
                with sr.AudioFile(chunk_path) as source:
                    audio_data = recognizer.record(source)
                    text = recognizer.recognize_google(audio_data, language='en-US')
                    
                    start_time = (i * chunk_length) / 1000
                    minutes = int(start_time // 60)
                    seconds = int(start_time % 60)
                    
                    lyrics.append({
                        'time': start_time,
                        'timestamp': f"[{minutes:02d}:{seconds:02d}]",
                        'text': text
                    })
            except sr.UnknownValueError:
                pass
            except sr.RequestError as e:
                print(f"API error: {e}")
            finally:
                if os.path.exists(chunk_path):
                    os.remove(chunk_path)
        
        return lyrics if lyrics else [{'time': 0, 'timestamp': '[00:00]', 'text': 'No speech detected. Please add lyrics manually.'}]
    
    except Exception as e:
        print(f"Error: {e}")
        return [{'time': 0, 'timestamp': '[00:00]', 'text': f'Error: {str(e)}'}]

@app.route('/')
def index():
    return send_from_directory('.', 'index.html')

@app.route('/<path:path>')
def serve_static(path):
    return send_from_directory('.', path)

@app.route('/api/extract', methods=['POST'])
def extract_lyrics_api():
    if 'audio' not in request.files:
        return jsonify({'error': 'No audio file'}), 400
    
    audio_file = request.files['audio']
    filename = f"{datetime.now().timestamp()}_{audio_file.filename}"
    filepath = os.path.join(UPLOAD_FOLDER, filename)
    audio_file.save(filepath)
    
    file_hash = get_file_hash(filepath)
    db = load_db()
    
    if file_hash in db:
        os.remove(filepath)
        return jsonify({'lyrics': db[file_hash], 'cached': True})
    
    lyrics = extract_lyrics(filepath)
    db[file_hash] = lyrics
    save_db(db)
    
    return jsonify({'lyrics': lyrics, 'cached': False})

if __name__ == '__main__':
    app.run(debug=True, port=5000, host='0.0.0.0')
