let audioFile = null;
let audioURL = null;
let syncedLyrics = [];

const uploadArea = document.getElementById('upload-area');
const audioFileInput = document.getElementById('audio-file');
const extractBtn = document.getElementById('extract-btn');
const loading = document.getElementById('loading');
const lyricsEditor = document.getElementById('lyrics-editor');
const audioPlayer = document.getElementById('audio-player');

const uploadSection = document.getElementById('upload-section');
const editorSection = document.getElementById('editor-section');
const lyricSection = document.getElementById('lyric-section');

const backToUpload = document.getElementById('back-to-upload');
const showLyrics = document.getElementById('show-lyrics');
const backToEditor = document.getElementById('back-to-editor');

uploadArea.addEventListener('click', () => audioFileInput.click());

uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('dragover');
});

uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('dragover');
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
    if (e.dataTransfer.files.length > 0) {
        handleFileSelect(e.dataTransfer.files[0]);
    }
});

audioFileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        handleFileSelect(e.target.files[0]);
    }
});

function handleFileSelect(file) {
    if (file.type.startsWith('audio/')) {
        audioFile = file;
        audioURL = URL.createObjectURL(file);
        uploadArea.querySelector('p').textContent = `✓ ${file.name}`;
        uploadArea.style.borderColor = '#ffd700';
        extractBtn.disabled = false;
    } else {
        alert('Please select a valid audio file');
    }
}

extractBtn.addEventListener('click', async () => {
    if (!audioFile) return;

    loading.classList.remove('hidden');
    loading.querySelector('p').textContent = 'Extracting lyrics... This may take a minute ⏳';
    extractBtn.disabled = true;

    const formData = new FormData();
    formData.append('audio', audioFile);

    try {
        const response = await fetch('http://localhost:5000/api/extract', {
            method: 'POST',
            body: formData
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Extraction failed');
        }

        const data = await response.json();
        syncedLyrics = data.lyrics;
        
        const lyricsText = syncedLyrics.map(l => 
            `${l.timestamp} ${l.text}`
        ).join('\n');
        
        lyricsEditor.value = lyricsText;
        
        if (data.cached) {
            alert('✨ Loaded from cache!');
        }
        
        showSection(editorSection);
    } catch (error) {
        alert(`Failed to extract lyrics: ${error.message}\n\nMake sure:\n1. Python backend is running (python app.py)\n2. FFmpeg is installed\n3. Internet connection is active`);
        extractBtn.disabled = false;
    } finally {
        loading.classList.add('hidden');
    }
});

backToUpload.addEventListener('click', () => {
    showSection(uploadSection);
    extractBtn.disabled = !audioFile;
});

backToEditor.addEventListener('click', () => showSection(editorSection));

showLyrics.addEventListener('click', () => {
    const lyrics = lyricsEditor.value.trim();
    if (!lyrics) {
        alert('Please add some lyrics first!');
        return;
    }
    
    parseLyrics(lyrics);
    audioPlayer.src = audioURL;
    showSection(lyricSection);
    setupLyricSync();
});

function showSection(section) {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    section.classList.add('active');
}

function parseLyrics(text) {
    syncedLyrics = [];
    const lines = text.split('\n').filter(line => line.trim());
    
    lines.forEach(line => {
        const timeMatch = line.match(/\[(\d{2}):(\d{2})\]/);
        if (timeMatch) {
            const minutes = parseInt(timeMatch[1]);
            const seconds = parseInt(timeMatch[2]);
            const time = minutes * 60 + seconds;
            const lyric = line.replace(/\[\d{2}:\d{2}\]/, '').trim();
            syncedLyrics.push({ time, text: lyric });
        } else if (line.trim()) {
            syncedLyrics.push({ time: null, text: line.trim() });
        }
    });
}

function setupLyricSync() {
    const lyricText = document.getElementById('lyric-text');
    
    if (syncedLyrics.length === 0) {
        lyricText.innerHTML = '<div class="lyric-line active">No lyrics available</div>';
        return;
    }
    
    lyricText.innerHTML = syncedLyrics.map((l, i) => 
        `<div class="lyric-line" data-index="${i}">${l.text}</div>`
    ).join('');
    
    const lyricLines = lyricText.querySelectorAll('.lyric-line');
    let currentIndex = -1;
    
    if (syncedLyrics.every(l => l.time === null)) {
        lyricLines[0]?.classList.add('active');
        animateWords(lyricLines[0]);
        createVisualizer();
        return;
    }
    
    audioPlayer.addEventListener('timeupdate', () => {
        const currentTime = audioPlayer.currentTime;
        
        let activeIndex = -1;
        for (let i = syncedLyrics.length - 1; i >= 0; i--) {
            if (syncedLyrics[i].time !== null && currentTime >= syncedLyrics[i].time) {
                activeIndex = i;
                break;
            }
        }
        
        if (activeIndex !== currentIndex && activeIndex >= 0) {
            currentIndex = activeIndex;
            
            lyricLines.forEach((line, i) => {
                line.classList.remove('active', 'prev', 'next');
                
                if (i === activeIndex) {
                    line.classList.add('active');
                    line.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    animateWords(line);
                } else if (i === activeIndex - 1) {
                    line.classList.add('prev');
                } else if (i === activeIndex + 1) {
                    line.classList.add('next');
                }
            });
        }
    });
    
    createVisualizer();
}

function animateWords(line) {
    if (!line) return;
    const text = line.textContent;
    const words = text.split(' ');
    line.innerHTML = words.map((word, i) => 
        `<span class="word" style="animation-delay: ${i * 0.1}s">${word}</span>`
    ).join(' ');
}

function createVisualizer() {
    const visualizer = document.getElementById('visualizer');
    if (!visualizer) return;
    
    visualizer.innerHTML = '';
    
    for (let i = 0; i < 50; i++) {
        const bar = document.createElement('div');
        bar.className = 'bar';
        bar.style.animationDelay = `${i * 0.05}s`;
        visualizer.appendChild(bar);
    }
}
