#!/usr/bin/env python3
"""
Python Examples for M3U Parser

This script demonstrates various use cases of the M3U Parser module.
"""

import sys
import os
import json
from pathlib import Path

# Add parent directory to path to import m3u_parser
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from m3u_parser import M3UParser, Channel


class Colors:
    """ANSI color codes for terminal output"""
    RESET = '\033[0m'
    BOLD = '\033[1m'
    GREEN = '\033[32m'
    YELLOW = '\033[33m'
    BLUE = '\033[34m'
    MAGENTA = '\033[35m'
    CYAN = '\033[36m'


def print_colored(text, color='RESET'):
    """Print colored text to console"""
    color_code = getattr(Colors, color, Colors.RESET)
    print(f"{color_code}{text}{Colors.RESET}")


def print_section(title):
    """Print a section header"""
    print('\n' + '=' * 50)
    print_colored(title, 'BOLD')
    print('=' * 50)


def example1_basic_parsing():
    """Example 1: Basic parsing and statistics"""
    print_section("Example 1: Basic Parsing and Statistics")
    
    try:
        # Parse the playlist
        parser = M3UParser('../lista.m3u')
        
        # Get statistics
        stats = parser.get_statistics()
        
        print_colored("\n📊 Playlist Statistics:", 'CYAN')
        print(f"  Total Channels: {stats['total_channels']}")
        print(f"  Categories: {stats['groups']}")
        print(f"  Channels with logos: {stats['channels_with_logos']}")
        print(f"  Channels with IDs: {stats['channels_with_ids']}")
        
        print_colored("\n📁 Group Distribution:", 'CYAN')
        for group, count in stats['group_distribution'].items():
            print(f"  {group}: {count} channels")
        
        print_colored("\n🔗 Stream Types:", 'CYAN')
        for stream_type, count in stats['stream_types'].items():
            print(f"  {stream_type}: {count} streams")
        
    except Exception as e:
        print_colored(f"Error: {e}", 'YELLOW')


def example2_search_filter():
    """Example 2: Search and filter channels"""
    print_section("Example 2: Search and Filter Channels")
    
    try:
        parser = M3UParser('../lista.m3u')
        
        # Search for news channels
        print_colored("\n🔍 Searching for 'noticias' channels:", 'CYAN')
        news_channels = parser.search('noticias')
        for channel in news_channels[:5]:  # Show first 5
            print(f"  • {channel.display_name} ({channel.group})")
        if len(news_channels) > 5:
            print(f"  ... and {len(news_channels) - 5} more")
        
        # Filter by group
        print_colored("\n📺 Argentina Channels:", 'CYAN')
        argentina_channels = parser.get_by_group('Argentina')
        for channel in argentina_channels[:5]:  # Show first 5
            print(f"  • {channel.display_name}")
            if channel.logo:
                print(f"    Logo: {channel.logo[:50]}...")
        
        # Get specific channel
        print_colored("\n🎯 Finding specific channel 'DW Español':", 'CYAN')
        dw_channel = parser.get_by_name('DW Español')
        if dw_channel:
            print(f"  Found: {dw_channel.display_name}")
            print(f"  URL: {dw_channel.stream_url}")
            print(f"  Type: {dw_channel.stream_type}")
            print(f"  Group: {dw_channel.group}")
        
        # Using index access
        print_colored("\n📍 Accessing channels by index:", 'CYAN')
        first_channel = parser[0]
        print(f"  First channel: {first_channel.display_name}")
        
        # Iterate through first 3 channels
        print_colored("\n🔄 Iterating through channels:", 'CYAN')
        for i, channel in enumerate(parser):
            if i >= 3:
                break
            print(f"  {i+1}. {channel.display_name}")
        
    except Exception as e:
        print_colored(f"Error: {e}", 'YELLOW')


def example3_export():
    """Example 3: Export filtered playlists"""
    print_section("Example 3: Export Filtered Playlists")
    
    try:
        parser = M3UParser('../lista.m3u')
        
        # Export sports channels
        print_colored("\n🏃 Exporting sports channels...", 'CYAN')
        sports_channels = parser.get_by_group('Deportes')
        if sports_channels:
            parser.export_m3u('sports_channels.m3u', sports_channels)
            print_colored(f"  ✓ Exported {len(sports_channels)} sports channels to sports_channels.m3u", 'GREEN')
        
        # Export to JSON
        print_colored("\n📄 Exporting all channels to JSON...", 'CYAN')
        parser.export_json('channels.json')
        print_colored(f"  ✓ Exported {len(parser)} channels to channels.json", 'GREEN')
        
        # Create custom playlist
        print_colored("\n🎨 Creating custom playlist...", 'CYAN')
        custom_channels = (
            parser.get_by_group('Noticias')[:3] +
            parser.get_by_group('Entretenimiento')[:2]
        )
        parser.export_m3u('custom_playlist.m3u', custom_channels)
        print_colored(f"  ✓ Created custom playlist with {len(custom_channels)} channels", 'GREEN')
        
        # Export as Python dict
        print_colored("\n🐍 Converting to Python dictionary...", 'CYAN')
        channels_dict = parser.to_dict()
        print(f"  Dictionary contains {len(channels_dict)} channel records")
        
    except Exception as e:
        print_colored(f"Error: {e}", 'YELLOW')


def example4_advanced_filtering():
    """Example 4: Advanced filtering and analysis"""
    print_section("Example 4: Advanced Filtering and Analysis")
    
    try:
        parser = M3UParser('../lista.m3u')
        
        # Find channels without logos
        print_colored("\n🖼️ Channels without logos:", 'CYAN')
        no_logo = [ch for ch in parser if not ch.logo]
        print(f"  Found {len(no_logo)} channels without logos")
        for channel in no_logo[:3]:
            print(f"  • {channel.display_name}")
        
        # Find HLS streams
        print_colored("\n📡 HLS Streams:", 'CYAN')
        hls_streams = [ch for ch in parser if ch.stream_type == 'hls']
        print(f"  Found {len(hls_streams)} HLS streams")
        for channel in hls_streams[:3]:
            print(f"  • {channel.display_name}: {channel.stream_url[:50]}...")
        
        # Group analysis
        print_colored("\n📊 Detailed Group Analysis:", 'CYAN')
        for group in parser.get_groups():
            channels = parser.get_by_group(group)
            hls_count = sum(1 for ch in channels if ch.stream_type == 'hls')
            logo_count = sum(1 for ch in channels if ch.logo)
            print(f"  {group}:")
            print(f"    - Total: {len(channels)} channels")
            print(f"    - HLS: {hls_count} streams")
            print(f"    - With logos: {logo_count} channels")
        
    except Exception as e:
        print_colored(f"Error: {e}", 'YELLOW')


def example5_channel_browser():
    """Example 5: Interactive channel browser"""
    print_section("Example 5: Channel Information Browser")
    
    try:
        parser = M3UParser('../lista.m3u')
        
        # Display groups as menu
        print_colored("\n📂 Available Categories:", 'CYAN')
        groups = parser.get_groups()
        for i, group in enumerate(groups, 1):
            print(f"  {i}. {group}")
        
        # Show sample from each group
        print_colored("\n📋 Sample Channels by Category:", 'CYAN')
        for group in groups:
            channels = parser.get_by_group(group)
            print_colored(f"\n  {group}:", 'MAGENTA')
            for channel in channels[:2]:
                print(f"    • {channel.display_name}")
                print(f"      URL: {channel.stream_url[:50]}...")
            if len(channels) > 2:
                print(f"    ... and {len(channels) - 2} more")
        
        # Search examples
        print_colored("\n🔎 Search Examples:", 'CYAN')
        search_terms = ['tv', 'hd', '24']
        for term in search_terms:
            results = parser.search(term)
            print(f"  '{term}': {len(results)} results")
        
    except Exception as e:
        print_colored(f"Error: {e}", 'YELLOW')


def example6_html_report():
    """Example 6: Generate HTML report"""
    print_section("Example 6: Generate HTML Report")
    
    try:
        parser = M3UParser('../lista.m3u')
        stats = parser.get_statistics()
        
        html_content = f"""<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>M3U Playlist Report</title>
    <style>
        body {{
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            margin: 40px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
        }}
        .container {{
            max-width: 1200px;
            margin: 0 auto;
            background: white;
            border-radius: 20px;
            padding: 40px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
        }}
        h1 {{
            color: #333;
            border-bottom: 3px solid #667eea;
            padding-bottom: 10px;
        }}
        .stats {{
            background: #f8f9fa;
            padding: 20px;
            border-radius: 10px;
            margin: 20px 0;
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
        }}
        .stat-item {{
            text-align: center;
            padding: 15px;
            background: white;
            border-radius: 8px;
        }}
        .stat-value {{
            font-size: 2em;
            font-weight: bold;
            color: #667eea;
        }}
        .stat-label {{
            color: #6c757d;
            margin-top: 5px;
        }}
        .channel-group {{
            background: #f8f9fa;
            padding: 20px;
            border-radius: 10px;
            margin: 20px 0;
        }}
        .group-title {{
            color: #667eea;
            font-size: 1.3em;
            font-weight: bold;
            margin-bottom: 15px;
        }}
        .channel {{
            padding: 12px;
            background: white;
            margin: 8px 0;
            border-radius: 6px;
            display: flex;
            align-items: center;
            transition: transform 0.2s;
        }}
        .channel:hover {{
            transform: translateX(5px);
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }}
        .logo {{
            width: 40px;
            height: 40px;
            object-fit: contain;
            margin-right: 15px;
            border-radius: 6px;
            background: #f8f9fa;
            padding: 2px;
        }}
        .no-logo {{
            width: 40px;
            height: 40px;
            margin-right: 15px;
            background: #e9ecef;
            border-radius: 6px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #6c757d;
        }}
    </style>
</head>
<body>
    <div class="container">
        <h1>📺 M3U Playlist Report</h1>
        
        <div class="stats">
            <div class="stat-item">
                <div class="stat-value">{stats['total_channels']}</div>
                <div class="stat-label">Total Channels</div>
            </div>
            <div class="stat-item">
                <div class="stat-value">{stats['groups']}</div>
                <div class="stat-label">Categories</div>
            </div>
            <div class="stat-item">
                <div class="stat-value">{stats['channels_with_logos']}</div>
                <div class="stat-label">With Logos</div>
            </div>
            <div class="stat-item">
                <div class="stat-value">{stats['stream_types'].get('hls', 0)}</div>
                <div class="stat-label">HLS Streams</div>
            </div>
        </div>
"""
        
        for group in parser.get_groups():
            channels = parser.get_by_group(group)
            html_content += f"""
        <div class="channel-group">
            <div class="group-title">{group} ({len(channels)} channels)</div>
"""
            for channel in channels:
                logo_html = f'<img src="{channel.logo}" class="logo" alt="{channel.display_name}">' if channel.logo else '<div class="no-logo">📺</div>'
                html_content += f"""
            <div class="channel">
                {logo_html}
                <div>
                    <strong>{channel.display_name}</strong>
                    <div style="color: #6c757d; font-size: 0.9em; margin-top: 3px;">
                        {channel.stream_type.upper()} Stream
                    </div>
                </div>
            </div>
"""
            html_content += "        </div>\n"
        
        html_content += """
    </div>
</body>
</html>"""
        
        # Save HTML report
        report_path = Path('playlist_report.html')
        report_path.write_text(html_content, encoding='utf-8')
        print_colored(f"\n✓ HTML report generated: {report_path}", 'GREEN')
        print_colored("  Open in browser to view the report", 'CYAN')
        
        # Also generate a CSV report
        print_colored("\n📊 Generating CSV report...", 'CYAN')
        csv_path = Path('channels.csv')
        with csv_path.open('w', encoding='utf-8') as f:
            f.write("Name,Display Name,Group,Stream Type,Logo,URL\n")
            for channel in parser:
                f.write(f'"{channel.name}","{channel.display_name}","{channel.group}",'
                       f'"{channel.stream_type}","{channel.logo}","{channel.stream_url}"\n')
        print_colored(f"  ✓ CSV report saved: {csv_path}", 'GREEN')
        
    except Exception as e:
        print_colored(f"Error: {e}", 'YELLOW')


def main():
    """Main function to run examples"""
    print_colored("\n🚀 M3U Parser Python Examples", 'BOLD')
    print_colored("=" * 40, 'BOLD')
    
    # Check command line arguments
    if len(sys.argv) > 1:
        try:
            example_num = int(sys.argv[1])
            examples = {
                1: example1_basic_parsing,
                2: example2_search_filter,
                3: example3_export,
                4: example4_advanced_filtering,
                5: example5_channel_browser,
                6: example6_html_report
            }
            
            if example_num in examples:
                examples[example_num]()
                print_colored("\n✨ Example completed!", 'GREEN')
            else:
                print_colored("Invalid example number. Please use 1-6", 'YELLOW')
        except ValueError:
            print_colored("Please provide a valid example number (1-6)", 'YELLOW')
    else:
        # Run all examples
        example1_basic_parsing()
        example2_search_filter()
        example3_export()
        example4_advanced_filtering()
        example5_channel_browser()
        example6_html_report()
        
        print_colored("\n✨ All examples completed!", 'GREEN')
        print_colored("\nTo run a specific example, use: python python_example.py [1-6]", 'CYAN')
        print_colored("Example: python python_example.py 3", 'CYAN')


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print_colored("\n\n👋 Interrupted by user", 'YELLOW')
    except Exception as e:
        print_colored(f"\n❌ Fatal error: {e}", 'YELLOW')
        sys.exit(1)