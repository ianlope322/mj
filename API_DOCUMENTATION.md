# M3U Playlist API Documentation

## Overview

This documentation covers the M3U playlist file format and provides comprehensive APIs and utilities for working with M3U playlists containing TV channel streams. The playlist (`lista.m3u`) contains various international and regional TV channels with streaming URLs.

## Table of Contents

1. [M3U File Format](#m3u-file-format)
2. [Channel Data Structure](#channel-data-structure)
3. [Python API](#python-api)
4. [JavaScript API](#javascript-api)
5. [Usage Examples](#usage-examples)
6. [Channel Categories](#channel-categories)
7. [Best Practices](#best-practices)

## M3U File Format

### Structure

The M3U (Moving Picture Experts Group Audio Layer 3 Uniform Resource Locator) playlist format is a plain text file that contains a list of media files or streaming URLs.

#### Basic Format
```
#EXTM3U
#EXTINF:[duration],[title]
[URL]
```

#### Extended Format (Used in this playlist)
```
#EXTM3U
#EXTINF:-1 tvg-id="[channel_id]" tvg-name="[channel_name]" tvg-logo="[logo_url]" group-title="[category]",[display_name]
[stream_url]
```

### Attributes

| Attribute | Description | Required | Example |
|-----------|-------------|----------|---------|
| `#EXTM3U` | File header indicating M3U format | Yes | `#EXTM3U` |
| `#EXTINF` | Extended information tag | Yes | `#EXTINF:-1` |
| `duration` | Duration in seconds (-1 for streams) | Yes | `-1` |
| `tvg-id` | Channel ID for EPG matching | No | `"dw-espanol"` |
| `tvg-name` | Channel name | No | `"DW Español"` |
| `tvg-logo` | URL to channel logo | No | `"https://i.imgur.com/o7aO8fF.png"` |
| `group-title` | Category/Group name | No | `"Noticias"` |
| `display_name` | Display name after comma | Yes | `DW Español` |
| `stream_url` | Actual stream URL | Yes | `https://dwamdstream104.akamaized.net/...` |

## Channel Data Structure

### Channel Object Model

```typescript
interface Channel {
  id: string;           // Unique identifier (tvg-id or generated)
  name: string;         // Channel name (tvg-name)
  displayName: string;  // Display name
  logo: string;         // Logo URL
  group: string;        // Category/Group
  streamUrl: string;    // Stream URL
  type: 'hls' | 'http' | 'custom';  // Stream type
}
```

### Available Categories

Based on the playlist, the following categories are available:

- **Noticias** (News)
- **Argentina** (Regional)
- **Entretenimiento** (Entertainment)
- **Kids** (Children's content)
- **Deportes** (Sports)

## Python API

### M3U Parser Class

```python
import re
from typing import List, Dict, Optional
from dataclasses import dataclass
from urllib.parse import urlparse

@dataclass
class Channel:
    """Represents a TV channel from the M3U playlist."""
    id: str
    name: str
    display_name: str
    logo: str
    group: str
    stream_url: str
    stream_type: str

class M3UParser:
    """Parser for M3U playlist files."""
    
    def __init__(self, file_path: str):
        """
        Initialize the M3U parser.
        
        Args:
            file_path: Path to the M3U file
        """
        self.file_path = file_path
        self.channels: List[Channel] = []
        self._parse()
    
    def _parse(self) -> None:
        """Parse the M3U file and populate channels list."""
        with open(self.file_path, 'r', encoding='utf-8') as file:
            lines = file.readlines()
        
        i = 0
        while i < len(lines):
            line = lines[i].strip()
            
            if line.startswith('#EXTINF:'):
                # Parse channel info
                channel_info = self._parse_extinf(line)
                
                # Get stream URL from next line
                if i + 1 < len(lines):
                    stream_url = lines[i + 1].strip()
                    if stream_url and not stream_url.startswith('#'):
                        channel = Channel(
                            id=channel_info.get('tvg-id', ''),
                            name=channel_info.get('tvg-name', ''),
                            display_name=channel_info.get('display_name', ''),
                            logo=channel_info.get('tvg-logo', ''),
                            group=channel_info.get('group-title', ''),
                            stream_url=stream_url,
                            stream_type=self._detect_stream_type(stream_url)
                        )
                        self.channels.append(channel)
                        i += 1
            i += 1
    
    def _parse_extinf(self, line: str) -> Dict[str, str]:
        """
        Parse EXTINF line to extract channel information.
        
        Args:
            line: EXTINF line from M3U file
            
        Returns:
            Dictionary with channel attributes
        """
        info = {}
        
        # Extract display name (after last comma)
        match = re.search(r',([^,]+)$', line)
        if match:
            info['display_name'] = match.group(1).strip()
        
        # Extract attributes
        patterns = {
            'tvg-id': r'tvg-id="([^"]*)"',
            'tvg-name': r'tvg-name="([^"]*)"',
            'tvg-logo': r'tvg-logo="([^"]*)"',
            'group-title': r'group-title="([^"]*)"'
        }
        
        for key, pattern in patterns.items():
            match = re.search(pattern, line)
            if match:
                info[key] = match.group(1)
        
        return info
    
    def _detect_stream_type(self, url: str) -> str:
        """
        Detect the type of stream from URL.
        
        Args:
            url: Stream URL
            
        Returns:
            Stream type (hls, http, or custom)
        """
        if '.m3u8' in url:
            return 'hls'
        elif url.startswith('http'):
            return 'http'
        else:
            return 'custom'
    
    def get_channels(self) -> List[Channel]:
        """Get all parsed channels."""
        return self.channels
    
    def get_by_group(self, group: str) -> List[Channel]:
        """
        Get channels filtered by group/category.
        
        Args:
            group: Group name to filter by
            
        Returns:
            List of channels in the specified group
        """
        return [ch for ch in self.channels if ch.group == group]
    
    def get_by_name(self, name: str) -> Optional[Channel]:
        """
        Find a channel by name (case-insensitive).
        
        Args:
            name: Channel name to search for
            
        Returns:
            Channel object if found, None otherwise
        """
        name_lower = name.lower()
        for channel in self.channels:
            if (channel.name.lower() == name_lower or 
                channel.display_name.lower() == name_lower):
                return channel
        return None
    
    def search(self, query: str) -> List[Channel]:
        """
        Search channels by query string.
        
        Args:
            query: Search query
            
        Returns:
            List of matching channels
        """
        query_lower = query.lower()
        results = []
        for channel in self.channels:
            if (query_lower in channel.name.lower() or
                query_lower in channel.display_name.lower() or
                query_lower in channel.group.lower()):
                results.append(channel)
        return results
    
    def get_groups(self) -> List[str]:
        """Get unique list of all groups/categories."""
        return list(set(ch.group for ch in self.channels if ch.group))
    
    def to_dict(self) -> List[Dict]:
        """Convert all channels to dictionary format."""
        return [
            {
                'id': ch.id,
                'name': ch.name,
                'display_name': ch.display_name,
                'logo': ch.logo,
                'group': ch.group,
                'stream_url': ch.stream_url,
                'stream_type': ch.stream_type
            }
            for ch in self.channels
        ]
    
    def export_m3u(self, output_path: str, channels: Optional[List[Channel]] = None) -> None:
        """
        Export channels to M3U file.
        
        Args:
            output_path: Path for output M3U file
            channels: List of channels to export (default: all channels)
        """
        if channels is None:
            channels = self.channels
        
        with open(output_path, 'w', encoding='utf-8') as file:
            file.write('#EXTM3U\n\n')
            for channel in channels:
                extinf = f'#EXTINF:-1 tvg-id="{channel.id}" tvg-name="{channel.name}" '
                extinf += f'tvg-logo="{channel.logo}" group-title="{channel.group}",{channel.display_name}\n'
                file.write(extinf)
                file.write(f'{channel.stream_url}\n\n')
```

### Usage Examples - Python

```python
# Example 1: Basic parsing and listing channels
from m3u_parser import M3UParser

# Initialize parser
parser = M3UParser('lista.m3u')

# Get all channels
all_channels = parser.get_channels()
print(f"Total channels: {len(all_channels)}")

# List all channels
for channel in all_channels:
    print(f"{channel.display_name} - {channel.group} - {channel.stream_url}")

# Example 2: Filter by category
news_channels = parser.get_by_group("Noticias")
print(f"\\nNews channels: {len(news_channels)}")
for channel in news_channels:
    print(f"  - {channel.display_name}")

# Example 3: Search for channels
search_results = parser.search("sports")
print(f"\\nChannels matching 'sports': {len(search_results)}")
for channel in search_results:
    print(f"  - {channel.display_name} ({channel.group})")

# Example 4: Get channel by name
channel = parser.get_by_name("DW Español")
if channel:
    print(f"\\nFound: {channel.display_name}")
    print(f"  URL: {channel.stream_url}")
    print(f"  Logo: {channel.logo}")

# Example 5: Export filtered playlist
argentina_channels = parser.get_by_group("Argentina")
parser.export_m3u("argentina_channels.m3u", argentina_channels)
print("Exported Argentina channels to argentina_channels.m3u")

# Example 6: Get all categories
categories = parser.get_groups()
print(f"\\nAvailable categories: {', '.join(categories)}")

# Example 7: Convert to JSON
import json

channels_dict = parser.to_dict()
with open('channels.json', 'w', encoding='utf-8') as f:
    json.dump(channels_dict, f, indent=2, ensure_ascii=False)
print("Exported channels to channels.json")
```

## JavaScript API

### M3U Parser Class

```javascript
class Channel {
    constructor(id, name, displayName, logo, group, streamUrl, streamType) {
        this.id = id;
        this.name = name;
        this.displayName = displayName;
        this.logo = logo;
        this.group = group;
        this.streamUrl = streamUrl;
        this.streamType = streamType;
    }
}

class M3UParser {
    /**
     * Initialize M3U parser
     * @param {string} content - M3U file content
     */
    constructor(content) {
        this.content = content;
        this.channels = [];
        this.parse();
    }

    /**
     * Parse M3U content
     * @private
     */
    parse() {
        const lines = this.content.split('\\n');
        
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim();
            
            if (line.startsWith('#EXTINF:')) {
                const channelInfo = this.parseExtinf(line);
                
                // Get stream URL from next line
                if (i + 1 < lines.length) {
                    const streamUrl = lines[i + 1].trim();
                    if (streamUrl && !streamUrl.startsWith('#')) {
                        const channel = new Channel(
                            channelInfo['tvg-id'] || '',
                            channelInfo['tvg-name'] || '',
                            channelInfo['display_name'] || '',
                            channelInfo['tvg-logo'] || '',
                            channelInfo['group-title'] || '',
                            streamUrl,
                            this.detectStreamType(streamUrl)
                        );
                        this.channels.push(channel);
                        i++;
                    }
                }
            }
        }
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
        if (url.includes('.m3u8')) {
            return 'hls';
        } else if (url.startsWith('http')) {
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
     * Get channel by name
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
        return [...new Set(this.channels.map(ch => ch.group).filter(g => g))];
    }

    /**
     * Convert channels to JSON
     * @returns {Object[]} Channels as plain objects
     */
    toJSON() {
        return this.channels.map(ch => ({
            id: ch.id,
            name: ch.name,
            displayName: ch.displayName,
            logo: ch.logo,
            group: ch.group,
            streamUrl: ch.streamUrl,
            streamType: ch.streamType
        }));
    }

    /**
     * Export channels to M3U format
     * @param {Channel[]} channels - Channels to export (optional)
     * @returns {string} M3U formatted string
     */
    exportM3U(channels = null) {
        const channelsToExport = channels || this.channels;
        let output = '#EXTM3U\\n\\n';
        
        for (const channel of channelsToExport) {
            output += `#EXTINF:-1 tvg-id="${channel.id}" tvg-name="${channel.name}" `;
            output += `tvg-logo="${channel.logo}" group-title="${channel.group}",${channel.displayName}\\n`;
            output += `${channel.streamUrl}\\n\\n`;
        }
        
        return output;
    }

    /**
     * Load M3U from URL (browser/Node.js)
     * @static
     * @param {string} url - URL to M3U file
     * @returns {Promise<M3UParser>} Parser instance
     */
    static async fromURL(url) {
        const response = await fetch(url);
        const content = await response.text();
        return new M3UParser(content);
    }

    /**
     * Load M3U from file (Node.js)
     * @static
     * @param {string} filePath - Path to M3U file
     * @returns {Promise<M3UParser>} Parser instance
     */
    static async fromFile(filePath) {
        const fs = require('fs').promises;
        const content = await fs.readFile(filePath, 'utf-8');
        return new M3UParser(content);
    }
}

// Export for Node.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { M3UParser, Channel };
}
```

### Usage Examples - JavaScript

```javascript
// Example 1: Basic parsing (Browser)
async function loadAndParsePlaylist() {
    // Load from URL
    const parser = await M3UParser.fromURL('/lista.m3u');
    
    // Get all channels
    const allChannels = parser.getChannels();
    console.log(`Total channels: ${allChannels.length}`);
    
    // List channels
    allChannels.forEach(channel => {
        console.log(`${channel.displayName} - ${channel.group}`);
    });
}

// Example 2: Node.js usage
const { M3UParser } = require('./m3u-parser');

async function parsePlaylist() {
    // Load from file
    const parser = await M3UParser.fromFile('lista.m3u');
    
    // Filter by category
    const newsChannels = parser.getByGroup('Noticias');
    console.log(`News channels: ${newsChannels.length}`);
    newsChannels.forEach(ch => console.log(`  - ${ch.displayName}`));
    
    // Search channels
    const sportsChannels = parser.search('sports');
    console.log(`\\nSports channels: ${sportsChannels.length}`);
    sportsChannels.forEach(ch => console.log(`  - ${ch.displayName}`));
}

// Example 3: Web player integration
class M3UPlayer {
    constructor(parser) {
        this.parser = parser;
        this.currentChannel = null;
    }
    
    /**
     * Create channel list UI
     */
    createChannelList(containerId) {
        const container = document.getElementById(containerId);
        const groups = this.parser.getGroups();
        
        groups.forEach(group => {
            const groupDiv = document.createElement('div');
            groupDiv.className = 'channel-group';
            
            const groupTitle = document.createElement('h3');
            groupTitle.textContent = group;
            groupDiv.appendChild(groupTitle);
            
            const channels = this.parser.getByGroup(group);
            const channelList = document.createElement('ul');
            
            channels.forEach(channel => {
                const li = document.createElement('li');
                li.className = 'channel-item';
                li.innerHTML = `
                    <img src="${channel.logo}" alt="${channel.displayName}" width="30">
                    <span>${channel.displayName}</span>
                `;
                li.onclick = () => this.playChannel(channel);
                channelList.appendChild(li);
            });
            
            groupDiv.appendChild(channelList);
            container.appendChild(groupDiv);
        });
    }
    
    /**
     * Play channel in video player
     */
    playChannel(channel) {
        this.currentChannel = channel;
        const video = document.getElementById('video-player');
        
        if (channel.streamType === 'hls') {
            // Use HLS.js for HLS streams
            if (Hls.isSupported()) {
                const hls = new Hls();
                hls.loadSource(channel.streamUrl);
                hls.attachMedia(video);
                hls.on(Hls.Events.MANIFEST_PARSED, () => {
                    video.play();
                });
            } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
                // Native HLS support (Safari)
                video.src = channel.streamUrl;
                video.play();
            }
        } else {
            // Direct HTTP streams
            video.src = channel.streamUrl;
            video.play();
        }
        
        // Update UI
        document.getElementById('now-playing').textContent = channel.displayName;
    }
}

// Example 4: Export filtered playlist
async function exportFilteredPlaylist() {
    const parser = await M3UParser.fromFile('lista.m3u');
    
    // Get Argentina channels
    const argentinaChannels = parser.getByGroup('Argentina');
    
    // Export to M3U format
    const m3uContent = parser.exportM3U(argentinaChannels);
    
    // Save to file (Node.js)
    const fs = require('fs').promises;
    await fs.writeFile('argentina_channels.m3u', m3uContent);
    console.log('Exported Argentina channels');
    
    // Or download in browser
    // const blob = new Blob([m3uContent], { type: 'text/plain' });
    // const url = URL.createObjectURL(blob);
    // const a = document.createElement('a');
    // a.href = url;
    // a.download = 'argentina_channels.m3u';
    // a.click();
}

// Example 5: React component
import React, { useState, useEffect } from 'react';

function ChannelList() {
    const [parser, setParser] = useState(null);
    const [channels, setChannels] = useState([]);
    const [selectedGroup, setSelectedGroup] = useState('');
    
    useEffect(() => {
        async function loadPlaylist() {
            const p = await M3UParser.fromURL('/lista.m3u');
            setParser(p);
            setChannels(p.getChannels());
        }
        loadPlaylist();
    }, []);
    
    const handleGroupChange = (group) => {
        setSelectedGroup(group);
        if (group === '') {
            setChannels(parser.getChannels());
        } else {
            setChannels(parser.getByGroup(group));
        }
    };
    
    const handleSearch = (query) => {
        if (query === '') {
            setChannels(parser.getChannels());
        } else {
            setChannels(parser.search(query));
        }
    };
    
    if (!parser) return <div>Loading...</div>;
    
    return (
        <div>
            <select onChange={(e) => handleGroupChange(e.target.value)}>
                <option value="">All Categories</option>
                {parser.getGroups().map(group => (
                    <option key={group} value={group}>{group}</option>
                ))}
            </select>
            
            <input 
                type="search" 
                placeholder="Search channels..."
                onChange={(e) => handleSearch(e.target.value)}
            />
            
            <div className="channels">
                {channels.map(channel => (
                    <div key={channel.streamUrl} className="channel">
                        <img src={channel.logo} alt={channel.displayName} />
                        <h4>{channel.displayName}</h4>
                        <p>{channel.group}</p>
                        <button onClick={() => playChannel(channel)}>
                            Play
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
```

## Channel Categories

The playlist contains the following channel categories with their respective channels:

### Noticias (News)
- DW Español - German international broadcaster in Spanish
- RT en Español - Russian international news
- C5N - Argentine news channel
- Todo Noticias - Argentine 24-hour news
- La Nación - Argentine news channel

### Argentina (Regional Channels)
- Canal 26 - Argentine news and general programming
- TV Pública - Argentine public television
- Telefe - Major Argentine network
- Artear HD - Argentine media company channel
- América TV - Argentine television network
- Canal 9 - Argentine television channel
- América 24 - 24-hour Argentine news
- 26 TV HD - HD version of Canal 26
- Crónica TV - Argentine news channel
- Canal 7 - Argentine public television
- Canal 7 Extensión - Extended programming

### Entretenimiento (Entertainment)
- Animal Planet - Wildlife and nature documentaries
- Warner HD - Movies and entertainment
- HBO HD - Premium movies and series

### Kids (Children's Programming)
- Cartoon Network - Animated series and cartoons

### Deportes (Sports)
- TyC Sports - Argentine sports channel
- TyC Sports 2 - Secondary sports channel
- Rereyano - Sports streaming
- DSports - DirecTV Sports

## Best Practices

### 1. Error Handling

Always implement proper error handling when working with streams:

```python
try:
    parser = M3UParser('lista.m3u')
    channels = parser.get_channels()
except FileNotFoundError:
    print("Playlist file not found")
except Exception as e:
    print(f"Error parsing playlist: {e}")
```

```javascript
try {
    const parser = await M3UParser.fromFile('lista.m3u');
    const channels = parser.getChannels();
} catch (error) {
    console.error('Error loading playlist:', error);
}
```

### 2. Stream Validation

Not all streams may be available at all times. Implement validation:

```python
import requests

def validate_stream(url):
    try:
        response = requests.head(url, timeout=5)
        return response.status_code == 200
    except:
        return False

# Validate channels
for channel in parser.get_channels():
    if validate_stream(channel.stream_url):
        print(f"✓ {channel.display_name} is online")
    else:
        print(f"✗ {channel.display_name} is offline")
```

### 3. Caching

Cache parsed data to improve performance:

```javascript
class CachedM3UParser extends M3UParser {
    constructor(content) {
        super(content);
        this.cache = new Map();
    }
    
    getByGroup(group) {
        const cacheKey = `group_${group}`;
        if (this.cache.has(cacheKey)) {
            return this.cache.get(cacheKey);
        }
        const result = super.getByGroup(group);
        this.cache.set(cacheKey, result);
        return result;
    }
}
```

### 4. Stream Type Detection

Properly detect and handle different stream types:

```python
def get_player_for_stream(channel):
    if channel.stream_type == 'hls':
        return 'HLS Player (HLS.js, native Safari)'
    elif channel.stream_type == 'http':
        return 'Standard HTML5 Video Player'
    else:
        return 'Custom player required'
```

### 5. Playlist Updates

Implement automatic playlist updates:

```javascript
class AutoUpdateParser {
    constructor(url, updateInterval = 3600000) { // 1 hour
        this.url = url;
        this.parser = null;
        this.updateInterval = updateInterval;
        this.startAutoUpdate();
    }
    
    async update() {
        this.parser = await M3UParser.fromURL(this.url);
        console.log('Playlist updated');
    }
    
    startAutoUpdate() {
        this.update();
        setInterval(() => this.update(), this.updateInterval);
    }
    
    getParser() {
        return this.parser;
    }
}
```

## Stream URL Types

The playlist contains different types of stream URLs:

1. **HLS Streams** (.m3u8)
   - Direct HLS manifest URLs
   - Requires HLS-compatible player
   - Example: `https://dwamdstream104.akamaized.net/hls/live/2015531/dwstream104/index.m3u8`

2. **HTTP Streams**
   - Standard HTTP URLs
   - May require additional processing
   - Example: `https://tvlivre.online/en-vivo/telefe/hl.html`

3. **Encoded Streams**
   - Base64 encoded parameters
   - Requires decoding and processing
   - Example: `https://bestleague.one/cvatt.html?get=VG9kb05vdGljaWFz`

## Testing

### Python Unit Tests

```python
import unittest
from m3u_parser import M3UParser, Channel

class TestM3UParser(unittest.TestCase):
    def setUp(self):
        self.parser = M3UParser('lista.m3u')
    
    def test_parse_channels(self):
        channels = self.parser.get_channels()
        self.assertGreater(len(channels), 0)
    
    def test_filter_by_group(self):
        news = self.parser.get_by_group('Noticias')
        self.assertGreater(len(news), 0)
        for channel in news:
            self.assertEqual(channel.group, 'Noticias')
    
    def test_search(self):
        results = self.parser.search('DW')
        self.assertGreater(len(results), 0)
    
    def test_get_by_name(self):
        channel = self.parser.get_by_name('DW Español')
        self.assertIsNotNone(channel)
        self.assertEqual(channel.display_name, 'DW Español')

if __name__ == '__main__':
    unittest.main()
```

### JavaScript Tests (Jest)

```javascript
const { M3UParser } = require('./m3u-parser');

describe('M3UParser', () => {
    let parser;
    
    beforeAll(async () => {
        parser = await M3UParser.fromFile('lista.m3u');
    });
    
    test('should parse channels', () => {
        const channels = parser.getChannels();
        expect(channels.length).toBeGreaterThan(0);
    });
    
    test('should filter by group', () => {
        const news = parser.getByGroup('Noticias');
        expect(news.length).toBeGreaterThan(0);
        news.forEach(channel => {
            expect(channel.group).toBe('Noticias');
        });
    });
    
    test('should search channels', () => {
        const results = parser.search('sports');
        expect(results.length).toBeGreaterThan(0);
    });
    
    test('should get channel by name', () => {
        const channel = parser.getByName('DW Español');
        expect(channel).not.toBeNull();
        expect(channel.displayName).toBe('DW Español');
    });
});
```

## Conclusion

This documentation provides a comprehensive guide for working with M3U playlist files, specifically the `lista.m3u` TV channel playlist. The provided APIs and examples enable developers to:

- Parse and manipulate M3U playlists
- Filter and search channels
- Integrate with video players
- Export custom playlists
- Build web and mobile applications

For additional support or contributions, please refer to the repository documentation or submit an issue/pull request.