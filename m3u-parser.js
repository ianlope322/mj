/**
 * M3U Playlist Parser Module for JavaScript
 * 
 * This module provides a comprehensive API for parsing and manipulating M3U playlist files,
 * specifically designed for TV channel playlists with extended attributes.
 * 
 * @module m3u-parser
 * @version 1.0.0
 * @license MIT
 */

/**
 * Represents a TV channel from the M3U playlist
 * @class
 */
class Channel {
    /**
     * Create a channel
     * @param {string} id - Unique identifier
     * @param {string} name - Channel name (tvg-name)
     * @param {string} displayName - Display name
     * @param {string} logo - Logo URL
     * @param {string} group - Category/Group
     * @param {string} streamUrl - Stream URL
     * @param {string} streamType - Stream type (hls, http, custom)
     */
    constructor(id, name, displayName, logo, group, streamUrl, streamType) {
        this.id = id;
        this.name = name;
        this.displayName = displayName;
        this.logo = logo;
        this.group = group;
        this.streamUrl = streamUrl;
        this.streamType = streamType;
    }

    /**
     * Convert channel to plain object
     * @returns {Object} Channel as plain object
     */
    toObject() {
        return {
            id: this.id,
            name: this.name,
            displayName: this.displayName,
            logo: this.logo,
            group: this.group,
            streamUrl: this.streamUrl,
            streamType: this.streamType
        };
    }

    /**
     * Convert channel to string
     * @returns {string} String representation
     */
    toString() {
        return `${this.displayName} (${this.group}) - ${this.streamUrl}`;
    }
}

/**
 * Parser for M3U playlist files with extended attributes
 * @class
 */
class M3UParser {
    /**
     * Initialize M3U parser
     * @param {string} content - M3U file content
     * @throws {Error} If content is not valid M3U format
     */
    constructor(content) {
        if (!content || typeof content !== 'string') {
            throw new Error('Invalid content provided');
        }
        
        this.content = content;
        this.channels = [];
        this.parse();
    }

    /**
     * Parse M3U content
     * @private
     * @throws {Error} If content is not valid M3U format
     */
    parse() {
        const lines = this.content.split('\n');
        
        // Check for M3U header
        if (!lines[0] || !lines[0].trim().startsWith('#EXTM3U')) {
            throw new Error('Invalid M3U file: Missing #EXTM3U header');
        }
        
        let channelCount = 0;
        
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim();
            
            if (line.startsWith('#EXTINF:')) {
                try {
                    const channelInfo = this.parseExtinf(line);
                    
                    // Get stream URL from next line
                    if (i + 1 < lines.length) {
                        const streamUrl = lines[i + 1].trim();
                        if (streamUrl && !streamUrl.startsWith('#')) {
                            // Generate ID if not provided
                            let channelId = channelInfo['tvg-id'] || '';
                            if (!channelId) {
                                channelId = `channel_${channelCount}`;
                            }
                            
                            const channel = new Channel(
                                channelId,
                                channelInfo['tvg-name'] || '',
                                channelInfo['display_name'] || '',
                                channelInfo['tvg-logo'] || '',
                                channelInfo['group-title'] || 'Uncategorized',
                                streamUrl,
                                this.detectStreamType(streamUrl)
                            );
                            this.channels.push(channel);
                            channelCount++;
                            i++;
                        }
                    }
                } catch (error) {
                    console.warn(`Error parsing channel at line ${i}: ${error.message}`);
                }
            }
        }
        
        console.log(`Successfully parsed ${this.channels.length} channels`);
    }

    /**
     * Parse EXTINF line
     * @private
     * @param {string} line - EXTINF line
     * @returns {Object} Channel information
     */
    parseExtinf(line) {
        const info = {};
        
        // Extract display name (after last comma)
        const displayNameMatch = line.match(/,([^,]+)$/);
        if (displayNameMatch) {
            info['display_name'] = displayNameMatch[1].trim();
        }
        
        // Extract attributes
        const patterns = {
            'tvg-id': /tvg-id="([^"]*)"/,
            'tvg-name': /tvg-name="([^"]*)"/,
            'tvg-logo': /tvg-logo="([^"]*)"/,
            'group-title': /group-title="([^"]*)"/
        };
        
        for (const [key, pattern] of Object.entries(patterns)) {
            const match = line.match(pattern);
            if (match) {
                info[key] = match[1];
            }
        }
        
        return info;
    }

    /**
     * Detect stream type from URL
     * @private
     * @param {string} url - Stream URL
     * @returns {string} Stream type
     */
    detectStreamType(url) {
        const urlLower = url.toLowerCase();
        if (urlLower.includes('.m3u8')) {
            return 'hls';
        } else if (url.startsWith('http://') || url.startsWith('https://')) {
            return 'http';
        } else {
            return 'custom';
        }
    }

    /**
     * Get all channels
     * @returns {Channel[]} All channels
     */
    getChannels() {
        return this.channels;
    }

    /**
     * Get channels by group
     * @param {string} group - Group name
     * @returns {Channel[]} Filtered channels
     */
    getByGroup(group) {
        return this.channels.filter(ch => ch.group === group);
    }

    /**
     * Get channel by name (case-insensitive)
     * @param {string} name - Channel name
     * @returns {Channel|null} Channel or null
     */
    getByName(name) {
        const nameLower = name.toLowerCase();
        return this.channels.find(ch => 
            ch.name.toLowerCase() === nameLower || 
            ch.displayName.toLowerCase() === nameLower
        ) || null;
    }

    /**
     * Get channel by ID
     * @param {string} id - Channel ID
     * @returns {Channel|null} Channel or null
     */
    getById(id) {
        return this.channels.find(ch => ch.id === id) || null;
    }

    /**
     * Search channels
     * @param {string} query - Search query
     * @returns {Channel[]} Matching channels
     */
    search(query) {
        const queryLower = query.toLowerCase();
        return this.channels.filter(ch =>
            ch.name.toLowerCase().includes(queryLower) ||
            ch.displayName.toLowerCase().includes(queryLower) ||
            ch.group.toLowerCase().includes(queryLower)
        );
    }

    /**
     * Get all unique groups
     * @returns {string[]} List of groups
     */
    getGroups() {
        const groups = new Set(this.channels.map(ch => ch.group).filter(g => g));
        return Array.from(groups).sort();
    }

    /**
     * Get stream type statistics
     * @returns {Object} Stream types and counts
     */
    getStreamTypes() {
        const types = {};
        this.channels.forEach(ch => {
            types[ch.streamType] = (types[ch.streamType] || 0) + 1;
        });
        return types;
    }

    /**
     * Get playlist statistics
     * @returns {Object} Various statistics
     */
    getStatistics() {
        const stats = {
            totalChannels: this.channels.length,
            groups: this.getGroups().length,
            groupDistribution: {},
            streamTypes: this.getStreamTypes(),
            channelsWithLogos: this.channels.filter(ch => ch.logo).length,
            channelsWithIds: this.channels.filter(ch => ch.id && !ch.id.startsWith('channel_')).length
        };
        
        // Calculate group distribution
        this.getGroups().forEach(group => {
            stats.groupDistribution[group] = this.getByGroup(group).length;
        });
        
        return stats;
    }

    /**
     * Convert channels to JSON
     * @returns {Object[]} Channels as plain objects
     */
    toJSON() {
        return this.channels.map(ch => ch.toObject());
    }

    /**
     * Export channels to M3U format
     * @param {Channel[]} channels - Channels to export (optional)
     * @returns {string} M3U formatted string
     */
    exportM3U(channels = null) {
        const channelsToExport = channels || this.channels;
        let output = '#EXTM3U\n\n';
        
        for (const channel of channelsToExport) {
            output += `#EXTINF:-1 tvg-id="${channel.id}" tvg-name="${channel.name}" `;
            output += `tvg-logo="${channel.logo}" group-title="${channel.group}",${channel.displayName}\n`;
            output += `${channel.streamUrl}\n\n`;
        }
        
        return output;
    }

    /**
     * Validate stream URLs (requires fetch API)
     * @async
     * @param {number} timeout - Timeout in milliseconds
     * @returns {Promise<Object>} Validation results
     */
    async validateStreams(timeout = 5000) {
        const results = {};
        
        for (const channel of this.channels) {
            try {
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), timeout);
                
                const response = await fetch(channel.streamUrl, {
                    method: 'HEAD',
                    signal: controller.signal
                });
                
                clearTimeout(timeoutId);
                results[channel.displayName] = response.ok;
            } catch (error) {
                results[channel.displayName] = false;
            }
        }
        
        return results;
    }

    /**
     * Load M3U from URL (browser/Node.js with fetch)
     * @static
     * @async
     * @param {string} url - URL to M3U file
     * @returns {Promise<M3UParser>} Parser instance
     */
    static async fromURL(url) {
        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const content = await response.text();
            return new M3UParser(content);
        } catch (error) {
            throw new Error(`Failed to load M3U from URL: ${error.message}`);
        }
    }

    /**
     * Load M3U from file (Node.js)
     * @static
     * @async
     * @param {string} filePath - Path to M3U file
     * @returns {Promise<M3UParser>} Parser instance
     */
    static async fromFile(filePath) {
        // Check if running in Node.js
        if (typeof window !== 'undefined') {
            throw new Error('fromFile method is only available in Node.js environment');
        }
        
        try {
            const fs = require('fs').promises;
            const content = await fs.readFile(filePath, 'utf-8');
            return new M3UParser(content);
        } catch (error) {
            throw new Error(`Failed to load M3U from file: ${error.message}`);
        }
    }

    /**
     * Save to file (Node.js)
     * @async
     * @param {string} filePath - Output file path
     * @param {Channel[]} channels - Channels to save (optional)
     * @returns {Promise<void>}
     */
    async saveToFile(filePath, channels = null) {
        // Check if running in Node.js
        if (typeof window !== 'undefined') {
            throw new Error('saveToFile method is only available in Node.js environment');
        }
        
        try {
            const fs = require('fs').promises;
            const content = this.exportM3U(channels);
            await fs.writeFile(filePath, content, 'utf-8');
            console.log(`Saved ${(channels || this.channels).length} channels to ${filePath}`);
        } catch (error) {
            throw new Error(`Failed to save M3U file: ${error.message}`);
        }
    }

    /**
     * Download M3U file (browser)
     * @param {string} filename - Download filename
     * @param {Channel[]} channels - Channels to download (optional)
     */
    download(filename = 'playlist.m3u', channels = null) {
        // Check if running in browser
        if (typeof window === 'undefined') {
            throw new Error('download method is only available in browser environment');
        }
        
        const content = this.exportM3U(channels);
        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        console.log(`Downloaded ${(channels || this.channels).length} channels as ${filename}`);
    }
}

/**
 * M3U Player class for web integration
 * @class
 */
class M3UPlayer {
    /**
     * Initialize player
     * @param {M3UParser} parser - M3U parser instance
     * @param {Object} options - Player options
     */
    constructor(parser, options = {}) {
        this.parser = parser;
        this.currentChannel = null;
        this.player = null;
        this.hls = null;
        this.options = {
            videoElementId: options.videoElementId || 'video-player',
            containerElementId: options.containerElementId || 'channel-list',
            autoplay: options.autoplay !== undefined ? options.autoplay : true,
            ...options
        };
    }

    /**
     * Initialize video player
     */
    initPlayer() {
        this.player = document.getElementById(this.options.videoElementId);
        if (!this.player) {
            console.error(`Video element with id '${this.options.videoElementId}' not found`);
            return false;
        }
        return true;
    }

    /**
     * Create channel list UI
     * @param {string} containerId - Container element ID
     */
    createChannelList(containerId = null) {
        const containerIdToUse = containerId || this.options.containerElementId;
        const container = document.getElementById(containerIdToUse);
        
        if (!container) {
            console.error(`Container element with id '${containerIdToUse}' not found`);
            return;
        }
        
        // Clear existing content
        container.innerHTML = '';
        
        // Create search box
        const searchBox = document.createElement('input');
        searchBox.type = 'search';
        searchBox.placeholder = 'Search channels...';
        searchBox.className = 'm3u-search';
        searchBox.addEventListener('input', (e) => this.filterChannels(e.target.value));
        container.appendChild(searchBox);
        
        // Create group filter
        const groupSelect = document.createElement('select');
        groupSelect.className = 'm3u-group-filter';
        groupSelect.innerHTML = '<option value="">All Categories</option>';
        this.parser.getGroups().forEach(group => {
            const option = document.createElement('option');
            option.value = group;
            option.textContent = group;
            groupSelect.appendChild(option);
        });
        groupSelect.addEventListener('change', (e) => this.filterByGroup(e.target.value));
        container.appendChild(groupSelect);
        
        // Create channels container
        const channelsDiv = document.createElement('div');
        channelsDiv.id = 'm3u-channels-container';
        channelsDiv.className = 'm3u-channels';
        container.appendChild(channelsDiv);
        
        // Display all channels initially
        this.displayChannels(this.parser.getChannels());
    }

    /**
     * Display channels in UI
     * @param {Channel[]} channels - Channels to display
     */
    displayChannels(channels) {
        const container = document.getElementById('m3u-channels-container');
        if (!container) return;
        
        container.innerHTML = '';
        
        // Group channels by category
        const grouped = {};
        channels.forEach(channel => {
            if (!grouped[channel.group]) {
                grouped[channel.group] = [];
            }
            grouped[channel.group].push(channel);
        });
        
        // Display grouped channels
        Object.entries(grouped).forEach(([group, groupChannels]) => {
            const groupDiv = document.createElement('div');
            groupDiv.className = 'm3u-channel-group';
            
            const groupTitle = document.createElement('h3');
            groupTitle.className = 'm3u-group-title';
            groupTitle.textContent = group;
            groupDiv.appendChild(groupTitle);
            
            const channelList = document.createElement('ul');
            channelList.className = 'm3u-channel-list';
            
            groupChannels.forEach(channel => {
                const li = document.createElement('li');
                li.className = 'm3u-channel-item';
                li.dataset.channelId = channel.id;
                
                if (channel.logo) {
                    const img = document.createElement('img');
                    img.src = channel.logo;
                    img.alt = channel.displayName;
                    img.className = 'm3u-channel-logo';
                    img.width = 40;
                    img.height = 40;
                    li.appendChild(img);
                }
                
                const nameSpan = document.createElement('span');
                nameSpan.className = 'm3u-channel-name';
                nameSpan.textContent = channel.displayName;
                li.appendChild(nameSpan);
                
                const playBtn = document.createElement('button');
                playBtn.className = 'm3u-play-btn';
                playBtn.textContent = '▶';
                playBtn.onclick = () => this.playChannel(channel);
                li.appendChild(playBtn);
                
                channelList.appendChild(li);
            });
            
            groupDiv.appendChild(channelList);
            container.appendChild(groupDiv);
        });
    }

    /**
     * Filter channels by search query
     * @param {string} query - Search query
     */
    filterChannels(query) {
        if (!query) {
            this.displayChannels(this.parser.getChannels());
        } else {
            const filtered = this.parser.search(query);
            this.displayChannels(filtered);
        }
    }

    /**
     * Filter channels by group
     * @param {string} group - Group name
     */
    filterByGroup(group) {
        if (!group) {
            this.displayChannels(this.parser.getChannels());
        } else {
            const filtered = this.parser.getByGroup(group);
            this.displayChannels(filtered);
        }
    }

    /**
     * Play channel in video player
     * @param {Channel} channel - Channel to play
     */
    playChannel(channel) {
        if (!this.player && !this.initPlayer()) {
            console.error('Video player not initialized');
            return;
        }
        
        this.currentChannel = channel;
        
        // Stop current stream
        this.stopCurrentStream();
        
        // Update UI
        this.updateNowPlaying(channel);
        
        if (channel.streamType === 'hls') {
            this.playHLS(channel.streamUrl);
        } else {
            this.playDirect(channel.streamUrl);
        }
    }

    /**
     * Play HLS stream
     * @private
     * @param {string} url - HLS stream URL
     */
    playHLS(url) {
        // Check for HLS.js support
        if (typeof Hls !== 'undefined' && Hls.isSupported()) {
            this.hls = new Hls({
                debug: false,
                enableWorker: true,
                lowLatencyMode: true
            });
            
            this.hls.loadSource(url);
            this.hls.attachMedia(this.player);
            
            this.hls.on(Hls.Events.MANIFEST_PARSED, () => {
                if (this.options.autoplay) {
                    this.player.play().catch(e => {
                        console.warn('Autoplay prevented:', e);
                    });
                }
            });
            
            this.hls.on(Hls.Events.ERROR, (event, data) => {
                if (data.fatal) {
                    console.error('HLS fatal error:', data);
                    this.handlePlaybackError();
                }
            });
        } else if (this.player.canPlayType('application/vnd.apple.mpegurl')) {
            // Native HLS support (Safari)
            this.player.src = url;
            if (this.options.autoplay) {
                this.player.play().catch(e => {
                    console.warn('Autoplay prevented:', e);
                });
            }
        } else {
            console.error('HLS is not supported in this browser');
            alert('Your browser does not support HLS playback. Please use a modern browser.');
        }
    }

    /**
     * Play direct stream
     * @private
     * @param {string} url - Stream URL
     */
    playDirect(url) {
        this.player.src = url;
        if (this.options.autoplay) {
            this.player.play().catch(e => {
                console.warn('Autoplay prevented:', e);
            });
        }
    }

    /**
     * Stop current stream
     */
    stopCurrentStream() {
        if (this.hls) {
            this.hls.destroy();
            this.hls = null;
        }
        if (this.player) {
            this.player.pause();
            this.player.src = '';
        }
    }

    /**
     * Update now playing UI
     * @private
     * @param {Channel} channel - Current channel
     */
    updateNowPlaying(channel) {
        // Update active state in channel list
        document.querySelectorAll('.m3u-channel-item').forEach(item => {
            item.classList.remove('active');
        });
        
        const activeItem = document.querySelector(`[data-channel-id="${channel.id}"]`);
        if (activeItem) {
            activeItem.classList.add('active');
        }
        
        // Update now playing text if element exists
        const nowPlaying = document.getElementById('now-playing');
        if (nowPlaying) {
            nowPlaying.textContent = `Now Playing: ${channel.displayName}`;
        }
    }

    /**
     * Handle playback errors
     * @private
     */
    handlePlaybackError() {
        console.error('Playback error for channel:', this.currentChannel?.displayName);
        // You can implement retry logic or error UI here
    }

    /**
     * Get current channel
     * @returns {Channel|null} Current channel
     */
    getCurrentChannel() {
        return this.currentChannel;
    }

    /**
     * Play next channel
     */
    playNext() {
        if (!this.currentChannel) return;
        
        const channels = this.parser.getChannels();
        const currentIndex = channels.findIndex(ch => ch.id === this.currentChannel.id);
        
        if (currentIndex < channels.length - 1) {
            this.playChannel(channels[currentIndex + 1]);
        } else {
            this.playChannel(channels[0]); // Loop to first
        }
    }

    /**
     * Play previous channel
     */
    playPrevious() {
        if (!this.currentChannel) return;
        
        const channels = this.parser.getChannels();
        const currentIndex = channels.findIndex(ch => ch.id === this.currentChannel.id);
        
        if (currentIndex > 0) {
            this.playChannel(channels[currentIndex - 1]);
        } else {
            this.playChannel(channels[channels.length - 1]); // Loop to last
        }
    }
}

// Export for different module systems
if (typeof module !== 'undefined' && module.exports) {
    // Node.js
    module.exports = { M3UParser, Channel, M3UPlayer };
} else if (typeof define === 'function' && define.amd) {
    // AMD
    define([], function() {
        return { M3UParser, Channel, M3UPlayer };
    });
} else {
    // Browser global
    if (typeof window !== 'undefined') {
        window.M3UParser = M3UParser;
        window.Channel = Channel;
        window.M3UPlayer = M3UPlayer;
    }
}