"""
M3U Playlist Parser Module

This module provides a comprehensive API for parsing and manipulating M3U playlist files,
specifically designed for TV channel playlists with extended attributes.

Author: M3U Parser API
Version: 1.0.0
License: MIT
"""

import re
from typing import List, Dict, Optional, Union
from dataclasses import dataclass
from urllib.parse import urlparse
import json
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@dataclass
class Channel:
    """
    Represents a TV channel from the M3U playlist.
    
    Attributes:
        id: Unique identifier (tvg-id or generated)
        name: Channel name (tvg-name)
        display_name: Display name shown to users
        logo: URL to channel logo image
        group: Category/Group the channel belongs to
        stream_url: URL to the stream
        stream_type: Type of stream (hls, http, or custom)
    """
    id: str
    name: str
    display_name: str
    logo: str
    group: str
    stream_url: str
    stream_type: str
    
    def to_dict(self) -> Dict:
        """Convert channel to dictionary."""
        return {
            'id': self.id,
            'name': self.name,
            'display_name': self.display_name,
            'logo': self.logo,
            'group': self.group,
            'stream_url': self.stream_url,
            'stream_type': self.stream_type
        }
    
    def __str__(self) -> str:
        """String representation of the channel."""
        return f"{self.display_name} ({self.group}) - {self.stream_url}"


class M3UParser:
    """
    Parser for M3U playlist files with extended attributes.
    
    This parser supports the extended M3U format with TVG attributes
    commonly used for IPTV playlists.
    
    Example:
        >>> parser = M3UParser('playlist.m3u')
        >>> channels = parser.get_channels()
        >>> news = parser.get_by_group('News')
    """
    
    def __init__(self, file_path: str):
        """
        Initialize the M3U parser.
        
        Args:
            file_path: Path to the M3U file
            
        Raises:
            FileNotFoundError: If the M3U file doesn't exist
            ValueError: If the file is not a valid M3U file
        """
        self.file_path = file_path
        self.channels: List[Channel] = []
        self._parse()
    
    def _parse(self) -> None:
        """
        Parse the M3U file and populate channels list.
        
        Raises:
            ValueError: If the file is not a valid M3U file
        """
        try:
            with open(self.file_path, 'r', encoding='utf-8') as file:
                lines = file.readlines()
        except FileNotFoundError:
            logger.error(f"File not found: {self.file_path}")
            raise
        except Exception as e:
            logger.error(f"Error reading file: {e}")
            raise
        
        # Check for M3U header
        if not lines or not lines[0].strip().startswith('#EXTM3U'):
            raise ValueError("Invalid M3U file: Missing #EXTM3U header")
        
        logger.info(f"Parsing M3U file: {self.file_path}")
        
        i = 0
        channel_count = 0
        while i < len(lines):
            line = lines[i].strip()
            
            if line.startswith('#EXTINF:'):
                # Parse channel info
                try:
                    channel_info = self._parse_extinf(line)
                    
                    # Get stream URL from next line
                    if i + 1 < len(lines):
                        stream_url = lines[i + 1].strip()
                        if stream_url and not stream_url.startswith('#'):
                            # Generate ID if not provided
                            channel_id = channel_info.get('tvg-id', '')
                            if not channel_id:
                                channel_id = f"channel_{channel_count}"
                            
                            channel = Channel(
                                id=channel_id,
                                name=channel_info.get('tvg-name', ''),
                                display_name=channel_info.get('display_name', ''),
                                logo=channel_info.get('tvg-logo', ''),
                                group=channel_info.get('group-title', 'Uncategorized'),
                                stream_url=stream_url,
                                stream_type=self._detect_stream_type(stream_url)
                            )
                            self.channels.append(channel)
                            channel_count += 1
                            i += 1
                except Exception as e:
                    logger.warning(f"Error parsing channel at line {i}: {e}")
            i += 1
        
        logger.info(f"Successfully parsed {len(self.channels)} channels")
    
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
        
        # Extract attributes using regex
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
        url_lower = url.lower()
        if '.m3u8' in url_lower:
            return 'hls'
        elif url.startswith(('http://', 'https://')):
            return 'http'
        else:
            return 'custom'
    
    def get_channels(self) -> List[Channel]:
        """
        Get all parsed channels.
        
        Returns:
            List of all Channel objects
        """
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
    
    def get_by_id(self, channel_id: str) -> Optional[Channel]:
        """
        Find a channel by ID.
        
        Args:
            channel_id: Channel ID to search for
            
        Returns:
            Channel object if found, None otherwise
        """
        for channel in self.channels:
            if channel.id == channel_id:
                return channel
        return None
    
    def search(self, query: str) -> List[Channel]:
        """
        Search channels by query string.
        
        Searches in channel names, display names, and groups.
        
        Args:
            query: Search query (case-insensitive)
            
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
        """
        Get unique list of all groups/categories.
        
        Returns:
            Sorted list of unique group names
        """
        groups = set(ch.group for ch in self.channels if ch.group)
        return sorted(list(groups))
    
    def get_stream_types(self) -> Dict[str, int]:
        """
        Get count of channels by stream type.
        
        Returns:
            Dictionary with stream types and their counts
        """
        types_count = {}
        for channel in self.channels:
            types_count[channel.stream_type] = types_count.get(channel.stream_type, 0) + 1
        return types_count
    
    def to_dict(self) -> List[Dict]:
        """
        Convert all channels to dictionary format.
        
        Returns:
            List of channel dictionaries
        """
        return [ch.to_dict() for ch in self.channels]
    
    def to_json(self, indent: int = 2) -> str:
        """
        Convert channels to JSON string.
        
        Args:
            indent: Number of spaces for indentation
            
        Returns:
            JSON string representation of channels
        """
        return json.dumps(self.to_dict(), indent=indent, ensure_ascii=False)
    
    def export_m3u(self, output_path: str, channels: Optional[List[Channel]] = None) -> None:
        """
        Export channels to M3U file.
        
        Args:
            output_path: Path for output M3U file
            channels: List of channels to export (default: all channels)
        """
        if channels is None:
            channels = self.channels
        
        try:
            with open(output_path, 'w', encoding='utf-8') as file:
                file.write('#EXTM3U\n\n')
                for channel in channels:
                    extinf = f'#EXTINF:-1 tvg-id="{channel.id}" tvg-name="{channel.name}" '
                    extinf += f'tvg-logo="{channel.logo}" group-title="{channel.group}",{channel.display_name}\n'
                    file.write(extinf)
                    file.write(f'{channel.stream_url}\n\n')
            logger.info(f"Exported {len(channels)} channels to {output_path}")
        except Exception as e:
            logger.error(f"Error exporting M3U file: {e}")
            raise
    
    def export_json(self, output_path: str, channels: Optional[List[Channel]] = None) -> None:
        """
        Export channels to JSON file.
        
        Args:
            output_path: Path for output JSON file
            channels: List of channels to export (default: all channels)
        """
        if channels is None:
            channels = self.channels
        
        try:
            channel_data = [ch.to_dict() for ch in channels]
            with open(output_path, 'w', encoding='utf-8') as file:
                json.dump(channel_data, file, indent=2, ensure_ascii=False)
            logger.info(f"Exported {len(channels)} channels to {output_path}")
        except Exception as e:
            logger.error(f"Error exporting JSON file: {e}")
            raise
    
    def validate_streams(self, timeout: int = 5) -> Dict[str, bool]:
        """
        Validate if streams are accessible.
        
        Note: This method requires the 'requests' library.
        
        Args:
            timeout: Timeout in seconds for each request
            
        Returns:
            Dictionary mapping channel display names to availability status
        """
        try:
            import requests
        except ImportError:
            logger.error("requests library is required for stream validation")
            raise ImportError("Please install requests: pip install requests")
        
        results = {}
        for channel in self.channels:
            try:
                response = requests.head(channel.stream_url, timeout=timeout)
                results[channel.display_name] = response.status_code == 200
            except:
                results[channel.display_name] = False
        
        return results
    
    def get_statistics(self) -> Dict:
        """
        Get statistics about the playlist.
        
        Returns:
            Dictionary with various statistics
        """
        stats = {
            'total_channels': len(self.channels),
            'groups': len(self.get_groups()),
            'group_distribution': {},
            'stream_types': self.get_stream_types(),
            'channels_with_logos': sum(1 for ch in self.channels if ch.logo),
            'channels_with_ids': sum(1 for ch in self.channels if ch.id and not ch.id.startswith('channel_'))
        }
        
        # Calculate group distribution
        for group in self.get_groups():
            stats['group_distribution'][group] = len(self.get_by_group(group))
        
        return stats
    
    def __len__(self) -> int:
        """Return the number of channels."""
        return len(self.channels)
    
    def __iter__(self):
        """Make the parser iterable over channels."""
        return iter(self.channels)
    
    def __getitem__(self, index: Union[int, str]) -> Channel:
        """
        Get channel by index or ID.
        
        Args:
            index: Integer index or string ID
            
        Returns:
            Channel object
            
        Raises:
            IndexError: If index is out of range
            KeyError: If ID is not found
        """
        if isinstance(index, int):
            return self.channels[index]
        elif isinstance(index, str):
            channel = self.get_by_id(index)
            if channel is None:
                raise KeyError(f"Channel with ID '{index}' not found")
            return channel
        else:
            raise TypeError(f"Index must be int or str, not {type(index).__name__}")
    
    def __repr__(self) -> str:
        """String representation of the parser."""
        return f"M3UParser(file='{self.file_path}', channels={len(self.channels)})"


def main():
    """
    Example usage of the M3U Parser.
    """
    # Parse the playlist
    parser = M3UParser('lista.m3u')
    
    # Print statistics
    print("=== Playlist Statistics ===")
    stats = parser.get_statistics()
    print(f"Total channels: {stats['total_channels']}")
    print(f"Groups: {stats['groups']}")
    print(f"Channels with logos: {stats['channels_with_logos']}")
    print("\nGroup distribution:")
    for group, count in stats['group_distribution'].items():
        print(f"  {group}: {count} channels")
    
    print("\nStream types:")
    for stream_type, count in stats['stream_types'].items():
        print(f"  {stream_type}: {count} channels")
    
    # List all groups
    print("\n=== Available Groups ===")
    for group in parser.get_groups():
        print(f"  - {group}")
    
    # Example: Get news channels
    print("\n=== News Channels ===")
    news_channels = parser.get_by_group("Noticias")
    for channel in news_channels:
        print(f"  - {channel.display_name}")
    
    # Example: Search for sports channels
    print("\n=== Sports Channels ===")
    sports_channels = parser.search("sport")
    for channel in sports_channels:
        print(f"  - {channel.display_name} ({channel.group})")
    
    # Example: Export filtered playlist
    argentina_channels = parser.get_by_group("Argentina")
    if argentina_channels:
        parser.export_m3u("argentina_channels.m3u", argentina_channels)
        print(f"\nExported {len(argentina_channels)} Argentina channels to argentina_channels.m3u")
    
    # Example: Export to JSON
    parser.export_json("all_channels.json")
    print(f"Exported all channels to all_channels.json")


if __name__ == "__main__":
    main()