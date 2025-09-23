# M3U Playlist Parser - Complete Documentation

## 📚 Overview

This repository provides comprehensive APIs and documentation for working with M3U playlist files, specifically designed for IPTV playlists with extended attributes. The project includes implementations in both Python and JavaScript, along with extensive examples and usage documentation.

## 📁 Project Structure

```
/workspace/
├── README.md                    # This file
├── API_DOCUMENTATION.md         # Comprehensive API documentation
├── lista.m3u                    # Sample M3U playlist file
├── m3u_parser.py               # Python implementation
├── m3u-parser.js               # JavaScript/Node.js implementation
└── examples/
    ├── web-player.html         # Browser-based web player
    ├── node-example.js         # Node.js usage examples
    └── python_example.py       # Python usage examples
```

## 🚀 Quick Start

### Python

```python
from m3u_parser import M3UParser

# Parse playlist
parser = M3UParser('lista.m3u')

# Get all channels
channels = parser.get_channels()

# Search channels
news = parser.search('news')

# Filter by category
sports = parser.get_by_group('Deportes')

# Export filtered playlist
parser.export_m3u('sports.m3u', sports)
```

### JavaScript (Node.js)

```javascript
const { M3UParser } = require('./m3u-parser');

// Parse playlist
const parser = await M3UParser.fromFile('lista.m3u');

// Get all channels
const channels = parser.getChannels();

// Search channels
const news = parser.search('news');

// Filter by category
const sports = parser.getByGroup('Deportes');

// Export filtered playlist
await parser.saveToFile('sports.m3u', sports);
```

### Browser

```html
<script src="m3u-parser.js"></script>
<script>
// Load playlist from URL
const parser = await M3UParser.fromURL('/lista.m3u');

// Create player
const player = new M3UPlayer(parser);
player.createChannelList('channel-container');
</script>
```

## 📖 Documentation

### Main Documentation

- **[API_DOCUMENTATION.md](API_DOCUMENTATION.md)** - Complete API reference with:
  - M3U file format specification
  - Channel data structure
  - Python API reference
  - JavaScript API reference
  - Usage examples for both languages
  - Best practices and tips

### API Features

Both Python and JavaScript implementations provide:

- ✅ **Parse M3U files** with extended attributes (tvg-id, tvg-name, tvg-logo, group-title)
- ✅ **Search and filter** channels by name, group, or any text
- ✅ **Export playlists** to M3U or JSON format
- ✅ **Channel management** - get by ID, name, or group
- ✅ **Statistics** - channel counts, group distribution, stream types
- ✅ **Stream validation** - check if streams are accessible
- ✅ **Web player integration** (JavaScript) with HLS.js support

## 💻 Examples

### Running Python Examples

```bash
# Run all examples
python examples/python_example.py

# Run specific example (1-6)
python examples/python_example.py 3
```

Examples include:
1. Basic parsing and statistics
2. Search and filter channels
3. Export filtered playlists
4. Advanced filtering and analysis
5. Channel information browser
6. Generate HTML report

### Running Node.js Examples

```bash
# Run all examples
node examples/node-example.js

# Run specific example (1-6)
node examples/node-example.js 3
```

### Web Player Example

Open `examples/web-player.html` in a modern browser to see:
- Beautiful, responsive UI
- Channel list with search and filtering
- HLS stream support
- Keyboard shortcuts
- Real-time statistics

## 📊 Channel Categories

The sample playlist (`lista.m3u`) contains channels in these categories:

- **Noticias** - News channels (DW Español, RT, C5N, etc.)
- **Argentina** - Regional Argentine channels
- **Entretenimiento** - Entertainment (Animal Planet, Warner HD, HBO)
- **Kids** - Children's programming (Cartoon Network)
- **Deportes** - Sports channels (TyC Sports, DSports)

## 🔧 Installation

### Python

No additional dependencies required for basic functionality. For stream validation:

```bash
pip install requests
```

### Node.js

No additional dependencies required. The module works with native Node.js.

### Browser

For HLS stream support, include HLS.js:

```html
<script src="https://cdn.jsdelivr.net/npm/hls.js@latest"></script>
```

## 📝 API Reference

### Python API

```python
class M3UParser:
    def __init__(self, file_path: str)
    def get_channels() -> List[Channel]
    def get_by_group(group: str) -> List[Channel]
    def get_by_name(name: str) -> Optional[Channel]
    def get_by_id(channel_id: str) -> Optional[Channel]
    def search(query: str) -> List[Channel]
    def get_groups() -> List[str]
    def get_statistics() -> Dict
    def export_m3u(output_path: str, channels: Optional[List[Channel]] = None)
    def export_json(output_path: str, channels: Optional[List[Channel]] = None)
    def validate_streams(timeout: int = 5) -> Dict[str, bool]
```

### JavaScript API

```javascript
class M3UParser {
    constructor(content)
    getChannels()
    getByGroup(group)
    getByName(name)
    getById(id)
    search(query)
    getGroups()
    getStatistics()
    exportM3U(channels = null)
    async validateStreams(timeout = 5000)
    static async fromURL(url)
    static async fromFile(filePath)
    async saveToFile(filePath, channels = null)
    download(filename = 'playlist.m3u', channels = null)
}
```

## 🎯 Use Cases

This API is perfect for:

- **IPTV Applications** - Build IPTV players and channel managers
- **Playlist Management** - Filter, sort, and organize M3U playlists
- **Stream Monitoring** - Validate and monitor stream availability
- **Content Discovery** - Search and browse channel collections
- **Data Export** - Convert M3U to JSON, CSV, or HTML reports
- **Web Integration** - Embed live TV streams in web applications

## 🤝 Contributing

Feel free to contribute by:
- Adding new features
- Improving documentation
- Reporting bugs
- Suggesting enhancements

## 📄 License

This project is provided as-is for educational and development purposes.

## 🆘 Support

For questions or issues:
1. Check the [API Documentation](API_DOCUMENTATION.md)
2. Review the examples in the `examples/` directory
3. Look at the source code comments

## 🎉 Features Highlights

- **Cross-platform** - Works in Python, Node.js, and browsers
- **Comprehensive** - Full CRUD operations on playlists
- **Well-documented** - Extensive documentation and examples
- **Production-ready** - Error handling, validation, and logging
- **Flexible** - Multiple export formats and filtering options
- **Modern** - ES6+ JavaScript, Python 3.6+ with type hints
- **Interactive** - Includes working web player example

---

**Happy Streaming! 📺**