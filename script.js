// ==========================================
// REPRODUCTOR DE TV - CONTROLES NEGROS
// ==========================================

class TVPlayer {
    constructor() {
        this.channels = [];
        this.currentChannelIndex = -1;
        this.hls = null;
        this.isPlaying = false;
        this.isMuted = false;
        this.volume = 50;
        
        this.initElements();
        this.initEventListeners();
        this.loadChannels();
        this.initHLS();
        this.restoreSettings();
    }

    initElements() {
        // Video
        this.video = document.getElementById('videoPlayer');
        
        // Controles
        this.playPauseBtn = document.getElementById('playPauseBtn');
        this.stopBtn = document.getElementById('stopBtn');
        this.muteBtn = document.getElementById('muteBtn');
        this.volumeSlider = document.getElementById('volumeSlider');
        this.fullscreenBtn = document.getElementById('fullscreenBtn');
        this.pipBtn = document.getElementById('pipBtn');
        this.settingsBtn = document.getElementById('settingsBtn');
        this.prevChannelBtn = document.getElementById('prevChannelBtn');
        this.nextChannelBtn = document.getElementById('nextChannelBtn');
        
        // Display elementos
        this.currentTime = document.getElementById('currentTime');
        this.duration = document.getElementById('duration');
        this.currentChannelName = document.getElementById('currentChannelName');
        this.channelNameBottom = document.getElementById('channelNameBottom');
        this.currentCategory = document.getElementById('currentCategory');
        this.connectionStatus = document.getElementById('connectionStatus');
        
        // Overlays
        this.loadingOverlay = document.getElementById('loadingOverlay');
        this.videoControls = document.getElementById('videoControls');
        
        // Lista de canales
        this.channelList = document.getElementById('channelList');
        this.searchInput = document.getElementById('searchInput');
        
        // Modal
        this.settingsModal = document.getElementById('settingsModal');
        
        // Tabs
        this.infoTabs = document.querySelectorAll('.info-tab');
        this.tabContents = document.querySelectorAll('.tab-content');
        
        // Progress bar
        this.progressBar = document.querySelector('.progress-bar');
        this.progressPlayed = document.querySelector('.progress-played');
        this.progressBuffered = document.querySelector('.progress-buffered');
        this.progressHandle = document.querySelector('.progress-handle');
        
        // Category buttons
        this.categoryBtns = document.querySelectorAll('.category-btn');
    }

    initEventListeners() {
        // Control de reproducción
        this.playPauseBtn.addEventListener('click', () => this.togglePlayPause());
        this.stopBtn.addEventListener('click', () => this.stop());
        
        // Control de audio
        this.muteBtn.addEventListener('click', () => this.toggleMute());
        this.volumeSlider.addEventListener('input', (e) => this.setVolume(e.target.value));
        
        // Control de pantalla
        this.fullscreenBtn.addEventListener('click', () => this.toggleFullscreen());
        this.pipBtn.addEventListener('click', () => this.togglePiP());
        
        // Navegación de canales
        this.prevChannelBtn.addEventListener('click', () => this.previousChannel());
        this.nextChannelBtn.addEventListener('click', () => this.nextChannel());
        
        // Configuración
        this.settingsBtn.addEventListener('click', () => this.openSettings());
        document.querySelector('.modal-close').addEventListener('click', () => this.closeSettings());
        
        // Búsqueda
        this.searchInput.addEventListener('input', (e) => this.filterChannels(e.target.value));
        
        // Categorías
        this.categoryBtns.forEach(btn => {
            btn.addEventListener('click', () => this.filterByCategory(btn.dataset.category));
        });
        
        // Tabs
        this.infoTabs.forEach(tab => {
            tab.addEventListener('click', () => this.switchTab(tab.dataset.tab));
        });
        
        // Progress bar
        this.progressBar.addEventListener('click', (e) => this.seek(e));
        
        // Video eventos
        this.video.addEventListener('timeupdate', () => this.updateProgress());
        this.video.addEventListener('loadedmetadata', () => this.updateDuration());
        this.video.addEventListener('play', () => this.onPlay());
        this.video.addEventListener('pause', () => this.onPause());
        this.video.addEventListener('ended', () => this.onEnded());
        this.video.addEventListener('error', (e) => this.onError(e));
        this.video.addEventListener('waiting', () => this.showLoading());
        this.video.addEventListener('canplay', () => this.hideLoading());
        
        // Atajos de teclado
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
        
        // Control de hover para los controles
        let controlsTimeout;
        const videoContainer = document.querySelector('.video-container');
        
        videoContainer.addEventListener('mousemove', () => {
            this.videoControls.classList.add('visible');
            clearTimeout(controlsTimeout);
            controlsTimeout = setTimeout(() => {
                if (this.isPlaying) {
                    this.videoControls.classList.remove('visible');
                }
            }, 3000);
        });
        
        videoContainer.addEventListener('mouseleave', () => {
            if (this.isPlaying) {
                this.videoControls.classList.remove('visible');
            }
        });
        
        // Settings toggles
        document.getElementById('autoplayToggle').addEventListener('change', (e) => {
            localStorage.setItem('autoplay', e.target.checked);
        });
        
        document.getElementById('cinemaMode').addEventListener('change', (e) => {
            document.body.classList.toggle('cinema-mode', e.target.checked);
        });
        
        // Click en modal background para cerrar
        this.settingsModal.addEventListener('click', (e) => {
            if (e.target === this.settingsModal) {
                this.closeSettings();
            }
        });
    }

    async loadChannels() {
        try {
            const response = await fetch('lista.m3u');
            const text = await response.text();
            this.channels = this.parseM3U(text);
            this.renderChannelList();
            
            // Auto-reproducir primer canal si autoplay está activado
            if (localStorage.getItem('autoplay') !== 'false' && this.channels.length > 0) {
                setTimeout(() => this.playChannel(0), 500);
            }
        } catch (error) {
            console.error('Error cargando canales:', error);
            this.showError('No se pudieron cargar los canales');
        }
    }

    parseM3U(text) {
        const lines = text.split('\n');
        const channels = [];
        let currentChannel = {};
        
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim();
            
            if (line.startsWith('#EXTINF:')) {
                // Parsear información del canal
                const match = line.match(/#EXTINF:[^,]+,(.+)/);
                const infoMatch = line.match(/tvg-name="([^"]+)"/);
                const logoMatch = line.match(/tvg-logo="([^"]+)"/);
                const groupMatch = line.match(/group-title="([^"]+)"/);
                
                currentChannel = {
                    name: infoMatch ? infoMatch[1] : (match ? match[1] : 'Canal sin nombre'),
                    logo: logoMatch ? logoMatch[1] : null,
                    group: groupMatch ? groupMatch[1] : 'Sin categoría'
                };
            } else if (line && !line.startsWith('#')) {
                // URL del stream
                if (currentChannel.name) {
                    currentChannel.url = line;
                    channels.push(currentChannel);
                    currentChannel = {};
                }
            }
        }
        
        return channels;
    }

    renderChannelList(filteredChannels = null) {
        const channelsToRender = filteredChannels || this.channels;
        this.channelList.innerHTML = '';
        
        channelsToRender.forEach((channel, index) => {
            const originalIndex = this.channels.indexOf(channel);
            const channelElement = document.createElement('div');
            channelElement.className = 'channel-item';
            channelElement.dataset.index = originalIndex;
            
            if (originalIndex === this.currentChannelIndex) {
                channelElement.classList.add('active');
            }
            
            channelElement.innerHTML = `
                <div class="channel-logo">
                    ${channel.logo ? 
                        `<img src="${channel.logo}" alt="${channel.name}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 8px;" onerror="this.style.display='none'; this.parentElement.innerHTML='<i class=\\"fas fa-tv\\"></i>'">` : 
                        '<i class="fas fa-tv"></i>'}
                </div>
                <div class="channel-info">
                    <div class="channel-name">${channel.name}</div>
                    <div class="channel-category">${channel.group}</div>
                </div>
                <div class="channel-status"></div>
            `;
            
            channelElement.addEventListener('click', () => {
                this.playChannel(originalIndex);
            });
            
            this.channelList.appendChild(channelElement);
        });
    }

    filterChannels(searchTerm) {
        const filtered = this.channels.filter(channel => 
            channel.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            channel.group.toLowerCase().includes(searchTerm.toLowerCase())
        );
        this.renderChannelList(filtered);
    }

    filterByCategory(category) {
        // Actualizar botones activos
        this.categoryBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.category === category);
        });
        
        if (category === 'all') {
            this.renderChannelList();
        } else {
            const filtered = this.channels.filter(channel => channel.group === category);
            this.renderChannelList(filtered);
        }
    }

    initHLS() {
        if (Hls.isSupported()) {
            this.hls = new Hls({
                debug: false,
                enableWorker: true,
                lowLatencyMode: true,
                backBufferLength: 90
            });
            
            this.hls.on(Hls.Events.ERROR, (event, data) => {
                console.error('HLS Error:', data);
                if (data.fatal) {
                    this.handleHLSError(data);
                }
            });
            
            this.hls.on(Hls.Events.MANIFEST_PARSED, () => {
                this.hideLoading();
                if (localStorage.getItem('autoplay') !== 'false') {
                    this.play();
                }
            });
        } else if (this.video.canPlayType('application/vnd.apple.mpegurl')) {
            // Safari nativo HLS
            this.video.addEventListener('loadedmetadata', () => {
                this.hideLoading();
                if (localStorage.getItem('autoplay') !== 'false') {
                    this.play();
                }
            });
        }
    }

    playChannel(index) {
        if (index < 0 || index >= this.channels.length) return;
        
        this.currentChannelIndex = index;
        const channel = this.channels[index];
        
        // Actualizar UI
        this.updateChannelInfo(channel);
        this.highlightActiveChannel(index);
        this.showLoading();
        
        // Detener stream anterior
        if (this.hls) {
            this.hls.detachMedia();
        }
        
        // Cargar nuevo stream
        if (channel.url.includes('.m3u8')) {
            if (Hls.isSupported() && this.hls) {
                this.hls.loadSource(channel.url);
                this.hls.attachMedia(this.video);
            } else {
                this.video.src = channel.url;
            }
        } else {
            // Para streams no HLS (como páginas web)
            this.showError('Este canal requiere un reproductor externo');
            window.open(channel.url, '_blank');
            return;
        }
        
        // Actualizar estado de conexión
        this.updateConnectionStatus(true);
    }

    updateChannelInfo(channel) {
        this.currentChannelName.textContent = channel.name;
        this.channelNameBottom.textContent = channel.name;
        this.currentCategory.textContent = channel.group;
        document.getElementById('channelDescription').textContent = 
            `Estás viendo ${channel.name} - Categoría: ${channel.group}`;
    }

    highlightActiveChannel(index) {
        document.querySelectorAll('.channel-item').forEach(item => {
            item.classList.toggle('active', parseInt(item.dataset.index) === index);
        });
    }

    play() {
        this.video.play().then(() => {
            this.isPlaying = true;
            this.updatePlayPauseButton();
        }).catch(error => {
            console.error('Error al reproducir:', error);
            this.showError('No se pudo reproducir el canal');
        });
    }

    pause() {
        this.video.pause();
        this.isPlaying = false;
        this.updatePlayPauseButton();
    }

    togglePlayPause() {
        if (this.isPlaying) {
            this.pause();
        } else {
            this.play();
        }
    }

    stop() {
        this.video.pause();
        this.video.currentTime = 0;
        if (this.hls) {
            this.hls.detachMedia();
        }
        this.isPlaying = false;
        this.updatePlayPauseButton();
        this.currentChannelIndex = -1;
        this.highlightActiveChannel(-1);
        this.currentChannelName.textContent = 'Selecciona un canal';
        this.channelNameBottom.textContent = '';
        this.currentCategory.textContent = '';
        this.updateConnectionStatus(false);
    }

    toggleMute() {
        this.isMuted = !this.isMuted;
        this.video.muted = this.isMuted;
        this.updateMuteButton();
    }

    setVolume(value) {
        this.volume = value;
        this.video.volume = value / 100;
        localStorage.setItem('volume', value);
        
        if (value == 0) {
            this.isMuted = true;
        } else if (this.isMuted) {
            this.isMuted = false;
        }
        this.updateMuteButton();
    }

    toggleFullscreen() {
        const container = document.querySelector('.video-container');
        
        if (!document.fullscreenElement) {
            container.requestFullscreen().catch(err => {
                console.error('Error al entrar en pantalla completa:', err);
            });
            this.fullscreenBtn.innerHTML = '<i class="fas fa-compress"></i>';
        } else {
            document.exitFullscreen();
            this.fullscreenBtn.innerHTML = '<i class="fas fa-expand"></i>';
        }
    }

    async togglePiP() {
        try {
            if (document.pictureInPictureElement) {
                await document.exitPictureInPicture();
            } else {
                await this.video.requestPictureInPicture();
            }
        } catch (error) {
            console.error('PiP no soportado:', error);
        }
    }

    previousChannel() {
        if (this.currentChannelIndex > 0) {
            this.playChannel(this.currentChannelIndex - 1);
        } else if (this.channels.length > 0) {
            this.playChannel(this.channels.length - 1);
        }
    }

    nextChannel() {
        if (this.currentChannelIndex < this.channels.length - 1) {
            this.playChannel(this.currentChannelIndex + 1);
        } else if (this.channels.length > 0) {
            this.playChannel(0);
        }
    }

    seek(event) {
        const rect = this.progressBar.getBoundingClientRect();
        const pos = (event.clientX - rect.left) / rect.width;
        this.video.currentTime = pos * this.video.duration;
    }

    updateProgress() {
        if (this.video.duration) {
            const progress = (this.video.currentTime / this.video.duration) * 100;
            this.progressPlayed.style.width = progress + '%';
            this.progressHandle.style.left = progress + '%';
            this.currentTime.textContent = this.formatTime(this.video.currentTime);
        }
        
        // Actualizar buffer
        if (this.video.buffered.length > 0) {
            const buffered = (this.video.buffered.end(0) / this.video.duration) * 100;
            this.progressBuffered.style.width = buffered + '%';
        }
    }

    updateDuration() {
        this.duration.textContent = this.formatTime(this.video.duration);
        
        // Actualizar estadísticas de calidad
        this.updateQualityStats();
    }

    updateQualityStats() {
        if (this.hls && this.hls.levels && this.hls.levels.length > 0) {
            const level = this.hls.levels[this.hls.currentLevel];
            if (level) {
                document.getElementById('videoResolution').textContent = `${level.width}x${level.height}`;
                document.getElementById('videoBitrate').textContent = `${Math.round(level.bitrate / 1000)} kbps`;
                document.getElementById('videoFps').textContent = level.frameRate || '30';
                document.getElementById('videoCodec').textContent = level.videoCodec || 'H.264';
            }
        } else {
            document.getElementById('videoResolution').textContent = `${this.video.videoWidth}x${this.video.videoHeight}`;
            document.getElementById('videoBitrate').textContent = '--';
            document.getElementById('videoFps').textContent = '--';
            document.getElementById('videoCodec').textContent = '--';
        }
    }

    formatTime(seconds) {
        if (isNaN(seconds) || !isFinite(seconds)) return '00:00';
        
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = Math.floor(seconds % 60);
        
        if (hours > 0) {
            return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        }
        return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    updatePlayPauseButton() {
        this.playPauseBtn.innerHTML = this.isPlaying ? 
            '<i class="fas fa-pause"></i>' : 
            '<i class="fas fa-play"></i>';
    }

    updateMuteButton() {
        if (this.isMuted || this.volume == 0) {
            this.muteBtn.innerHTML = '<i class="fas fa-volume-mute"></i>';
        } else if (this.volume < 50) {
            this.muteBtn.innerHTML = '<i class="fas fa-volume-down"></i>';
        } else {
            this.muteBtn.innerHTML = '<i class="fas fa-volume-up"></i>';
        }
    }

    updateConnectionStatus(connected) {
        if (connected) {
            this.connectionStatus.className = 'status-indicator connected';
            this.connectionStatus.innerHTML = '<i class="fas fa-circle"></i> Conectado';
        } else {
            this.connectionStatus.className = 'status-indicator disconnected';
            this.connectionStatus.innerHTML = '<i class="fas fa-circle"></i> Desconectado';
        }
    }

    showLoading() {
        this.loadingOverlay.classList.add('visible');
    }

    hideLoading() {
        this.loadingOverlay.classList.remove('visible');
    }

    showError(message) {
        this.loadingOverlay.innerHTML = `
            <div style="text-align: center;">
                <i class="fas fa-exclamation-triangle" style="font-size: 48px; color: #ff0000; margin-bottom: 20px;"></i>
                <p>${message}</p>
            </div>
        `;
        this.loadingOverlay.classList.add('visible');
        
        setTimeout(() => {
            this.loadingOverlay.classList.remove('visible');
            setTimeout(() => {
                this.loadingOverlay.innerHTML = `
                    <div class="spinner"></div>
                    <p>Cargando canal...</p>
                `;
            }, 300);
        }, 3000);
    }

    onPlay() {
        this.isPlaying = true;
        this.updatePlayPauseButton();
    }

    onPause() {
        this.isPlaying = false;
        this.updatePlayPauseButton();
    }

    onEnded() {
        this.isPlaying = false;
        this.updatePlayPauseButton();
        
        // Auto-reproducir siguiente canal si está habilitado
        if (localStorage.getItem('autoplay') !== 'false') {
            this.nextChannel();
        }
    }

    onError(error) {
        console.error('Error de video:', error);
        this.showError('Error al cargar el stream');
        this.updateConnectionStatus(false);
    }

    handleHLSError(data) {
        switch(data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
                console.error('Error de red, intentando recuperar...');
                this.hls.startLoad();
                break;
            case Hls.ErrorTypes.MEDIA_ERROR:
                console.error('Error de medios, intentando recuperar...');
                this.hls.recoverMediaError();
                break;
            default:
                console.error('Error fatal, reiniciando stream...');
                this.playChannel(this.currentChannelIndex);
                break;
        }
    }

    handleKeyboard(event) {
        // Solo manejar si no estamos en un input
        if (event.target.tagName === 'INPUT') return;
        
        switch(event.key) {
            case ' ':
            case 'k':
                event.preventDefault();
                this.togglePlayPause();
                break;
            case 'f':
                this.toggleFullscreen();
                break;
            case 'm':
                this.toggleMute();
                break;
            case 'ArrowLeft':
                this.video.currentTime -= 10;
                break;
            case 'ArrowRight':
                this.video.currentTime += 10;
                break;
            case 'ArrowUp':
                event.preventDefault();
                this.setVolume(Math.min(100, this.volume + 10));
                this.volumeSlider.value = this.volume;
                break;
            case 'ArrowDown':
                event.preventDefault();
                this.setVolume(Math.max(0, this.volume - 10));
                this.volumeSlider.value = this.volume;
                break;
            case 'p':
                this.previousChannel();
                break;
            case 'n':
                this.nextChannel();
                break;
        }
    }

    switchTab(tabName) {
        this.infoTabs.forEach(tab => {
            tab.classList.toggle('active', tab.dataset.tab === tabName);
        });
        
        this.tabContents.forEach(content => {
            if (content.id === `${tabName}Tab`) {
                content.classList.add('active');
            } else {
                content.classList.remove('active');
            }
        });
    }

    openSettings() {
        this.settingsModal.classList.add('active');
    }

    closeSettings() {
        this.settingsModal.classList.remove('active');
    }

    restoreSettings() {
        // Restaurar volumen
        const savedVolume = localStorage.getItem('volume');
        if (savedVolume) {
            this.volume = parseInt(savedVolume);
            this.volumeSlider.value = this.volume;
            this.video.volume = this.volume / 100;
        }
        
        // Restaurar autoplay
        const autoplay = localStorage.getItem('autoplay') !== 'false';
        document.getElementById('autoplayToggle').checked = autoplay;
    }
}

// Inicializar el reproductor cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    const player = new TVPlayer();
    
    // Hacer el player global para debug si es necesario
    window.tvPlayer = player;
});