#!/usr/bin/env node

/**
 * Node.js Example for M3U Parser
 * 
 * This example demonstrates various use cases of the M3U Parser in Node.js
 */

const { M3UParser, Channel } = require('../m3u-parser.js');
const fs = require('fs').promises;
const path = require('path');

// Colors for console output
const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m'
};

/**
 * Print colored text to console
 */
function print(text, color = 'reset') {
    console.log(`${colors[color]}${text}${colors.reset}`);
}

/**
 * Print a section header
 */
function printSection(title) {
    console.log('\n' + '='.repeat(50));
    print(title, 'bright');
    console.log('='.repeat(50));
}

/**
 * Example 1: Basic parsing and statistics
 */
async function example1() {
    printSection('Example 1: Basic Parsing and Statistics');
    
    try {
        // Load and parse the M3U file
        const parser = await M3UParser.fromFile(path.join(__dirname, '..', 'lista.m3u'));
        
        // Get statistics
        const stats = parser.getStatistics();
        
        print('\n📊 Playlist Statistics:', 'cyan');
        console.log(`  Total Channels: ${stats.totalChannels}`);
        console.log(`  Categories: ${stats.groups}`);
        console.log(`  Channels with logos: ${stats.channelsWithLogos}`);
        console.log(`  Channels with IDs: ${stats.channelsWithIds}`);
        
        print('\n📁 Group Distribution:', 'cyan');
        Object.entries(stats.groupDistribution).forEach(([group, count]) => {
            console.log(`  ${group}: ${count} channels`);
        });
        
        print('\n🔗 Stream Types:', 'cyan');
        Object.entries(stats.streamTypes).forEach(([type, count]) => {
            console.log(`  ${type}: ${count} streams`);
        });
        
    } catch (error) {
        print(`Error: ${error.message}`, 'yellow');
    }
}

/**
 * Example 2: Search and filter channels
 */
async function example2() {
    printSection('Example 2: Search and Filter Channels');
    
    try {
        const parser = await M3UParser.fromFile(path.join(__dirname, '..', 'lista.m3u'));
        
        // Search for news channels
        print('\n🔍 Searching for "news" channels:', 'cyan');
        const newsChannels = parser.search('noticias');
        newsChannels.forEach(channel => {
            console.log(`  • ${channel.displayName} (${channel.group})`);
        });
        
        // Filter by group
        print('\n📺 Argentina Channels:', 'cyan');
        const argentinaChannels = parser.getByGroup('Argentina');
        argentinaChannels.forEach(channel => {
            console.log(`  • ${channel.displayName}`);
            if (channel.logo) {
                console.log(`    Logo: ${channel.logo}`);
            }
        });
        
        // Get specific channel
        print('\n🎯 Finding specific channel "DW Español":', 'cyan');
        const dwChannel = parser.getByName('DW Español');
        if (dwChannel) {
            console.log(`  Found: ${dwChannel.displayName}`);
            console.log(`  URL: ${dwChannel.streamUrl}`);
            console.log(`  Type: ${dwChannel.streamType}`);
            console.log(`  Group: ${dwChannel.group}`);
        }
        
    } catch (error) {
        print(`Error: ${error.message}`, 'yellow');
    }
}

/**
 * Example 3: Export filtered playlists
 */
async function example3() {
    printSection('Example 3: Export Filtered Playlists');
    
    try {
        const parser = await M3UParser.fromFile(path.join(__dirname, '..', 'lista.m3u'));
        
        // Export sports channels
        print('\n🏃 Exporting sports channels...', 'cyan');
        const sportsChannels = parser.getByGroup('Deportes');
        if (sportsChannels.length > 0) {
            const outputPath = path.join(__dirname, 'sports_channels.m3u');
            await parser.saveToFile(outputPath, sportsChannels);
            print(`  ✓ Exported ${sportsChannels.length} sports channels to sports_channels.m3u`, 'green');
        }
        
        // Export to JSON
        print('\n📄 Exporting all channels to JSON...', 'cyan');
        const jsonPath = path.join(__dirname, 'channels.json');
        const jsonData = JSON.stringify(parser.toJSON(), null, 2);
        await fs.writeFile(jsonPath, jsonData, 'utf-8');
        print(`  ✓ Exported ${parser.getChannels().length} channels to channels.json`, 'green');
        
        // Create custom playlist
        print('\n🎨 Creating custom playlist...', 'cyan');
        const customChannels = [
            ...parser.getByGroup('Noticias').slice(0, 3),
            ...parser.getByGroup('Entretenimiento').slice(0, 2)
        ];
        const customPath = path.join(__dirname, 'custom_playlist.m3u');
        await parser.saveToFile(customPath, customChannels);
        print(`  ✓ Created custom playlist with ${customChannels.length} channels`, 'green');
        
    } catch (error) {
        print(`Error: ${error.message}`, 'yellow');
    }
}

/**
 * Example 4: Validate streams (requires internet connection)
 */
async function example4() {
    printSection('Example 4: Validate Streams');
    
    print('\n⚠️  This example requires an internet connection and may take some time...', 'yellow');
    
    try {
        const parser = await M3UParser.fromFile(path.join(__dirname, '..', 'lista.m3u'));
        
        // Validate first 5 channels
        print('\n🔄 Validating first 5 channels...', 'cyan');
        const channelsToTest = parser.getChannels().slice(0, 5);
        
        for (const channel of channelsToTest) {
            try {
                const response = await fetch(channel.streamUrl, { method: 'HEAD' });
                const status = response.ok ? '✓ Online' : '✗ Offline';
                const color = response.ok ? 'green' : 'yellow';
                print(`  ${status} - ${channel.displayName}`, color);
            } catch (error) {
                print(`  ✗ Error - ${channel.displayName}: ${error.message}`, 'yellow');
            }
        }
        
    } catch (error) {
        print(`Error: ${error.message}`, 'yellow');
    }
}

/**
 * Example 5: Interactive channel browser
 */
async function example5() {
    printSection('Example 5: Channel Information Browser');
    
    try {
        const parser = await M3UParser.fromFile(path.join(__dirname, '..', 'lista.m3u'));
        
        // Display groups as menu
        print('\n📂 Available Categories:', 'cyan');
        const groups = parser.getGroups();
        groups.forEach((group, index) => {
            console.log(`  ${index + 1}. ${group}`);
        });
        
        // Show sample from each group
        print('\n📋 Sample Channels by Category:', 'cyan');
        groups.forEach(group => {
            const channels = parser.getByGroup(group);
            print(`\n  ${group}:`, 'magenta');
            channels.slice(0, 2).forEach(channel => {
                console.log(`    • ${channel.displayName}`);
                console.log(`      URL: ${channel.streamUrl.substring(0, 50)}...`);
            });
            if (channels.length > 2) {
                console.log(`    ... and ${channels.length - 2} more`);
            }
        });
        
    } catch (error) {
        print(`Error: ${error.message}`, 'yellow');
    }
}

/**
 * Example 6: Generate HTML report
 */
async function example6() {
    printSection('Example 6: Generate HTML Report');
    
    try {
        const parser = await M3UParser.fromFile(path.join(__dirname, '..', 'lista.m3u'));
        const stats = parser.getStatistics();
        
        const html = `<!DOCTYPE html>
<html>
<head>
    <title>M3U Playlist Report</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 40px; background: #f5f5f5; }
        h1 { color: #333; }
        .stats { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .channel-group { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .channel { padding: 10px; border-bottom: 1px solid #eee; }
        .channel:last-child { border-bottom: none; }
        .logo { width: 30px; height: 30px; vertical-align: middle; margin-right: 10px; }
        .group-title { color: #667eea; font-weight: bold; margin-bottom: 10px; }
    </style>
</head>
<body>
    <h1>M3U Playlist Report</h1>
    <div class="stats">
        <h2>Statistics</h2>
        <p>Total Channels: ${stats.totalChannels}</p>
        <p>Categories: ${stats.groups}</p>
        <p>Channels with logos: ${stats.channelsWithLogos}</p>
    </div>
    ${parser.getGroups().map(group => {
        const channels = parser.getByGroup(group);
        return `
        <div class="channel-group">
            <div class="group-title">${group} (${channels.length} channels)</div>
            ${channels.map(ch => `
                <div class="channel">
                    ${ch.logo ? `<img src="${ch.logo}" class="logo" alt="${ch.displayName}">` : ''}
                    <strong>${ch.displayName}</strong>
                </div>
            `).join('')}
        </div>`;
    }).join('')}
</body>
</html>`;
        
        const reportPath = path.join(__dirname, 'playlist_report.html');
        await fs.writeFile(reportPath, html, 'utf-8');
        print(`\n✓ HTML report generated: playlist_report.html`, 'green');
        print(`  Open in browser to view the report`, 'cyan');
        
    } catch (error) {
        print(`Error: ${error.message}`, 'yellow');
    }
}

/**
 * Main function to run all examples
 */
async function main() {
    print('\n🚀 M3U Parser Node.js Examples', 'bright');
    print('================================\n', 'bright');
    
    const args = process.argv.slice(2);
    
    if (args.length === 0) {
        // Run all examples
        await example1();
        await example2();
        await example3();
        // await example4(); // Skip validation by default (requires internet)
        await example5();
        await example6();
        
        print('\n✨ All examples completed!', 'green');
        print('\nTo run a specific example, use: node node-example.js [1-6]', 'cyan');
        print('Example: node node-example.js 3', 'cyan');
    } else {
        // Run specific example
        const exampleNum = parseInt(args[0]);
        const examples = {
            1: example1,
            2: example2,
            3: example3,
            4: example4,
            5: example5,
            6: example6
        };
        
        if (examples[exampleNum]) {
            await examples[exampleNum]();
            print('\n✨ Example completed!', 'green');
        } else {
            print(`Invalid example number. Please use 1-6`, 'yellow');
        }
    }
}

// Run the examples
main().catch(error => {
    print(`\n❌ Fatal error: ${error.message}`, 'yellow');
    process.exit(1);
});