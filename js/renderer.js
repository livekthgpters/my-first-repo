// Renderer Class
class Renderer {
    constructor() {
        this.dungeonGrid = document.getElementById('dungeon-grid');
        this.messages = document.getElementById('messages');
        this.messageHistory = [];
        this.maxMessages = 10;
    }

    // Render the entire game state
    render(gameState) {
        this.renderDungeon(gameState);
        this.renderStatus(gameState.player);
    }

    // Render dungeon with player, monsters, and items
    renderDungeon(gameState) {
        const { dungeon, player, monsters, items } = gameState;
        let output = '';

        for (let y = 0; y < dungeon.height; y++) {
            let rowDiv = '<div class="tile-row">';
            for (let x = 0; x < dungeon.width; x++) {
                let char = dungeon.getTile(x, y);
                let cssClass = 'tile';
                let tileContent = '';

                // Check if player is at this position
                if (player.x === x && player.y === y) {
                    char = player.symbol;
                    cssClass += ' tile-player';
                    tileContent = '<div class="player-sprite"></div>';
                }
                // Check if monster is at this position
                else {
                    const monster = monsters.find(m => m.alive && m.x === x && m.y === y);
                    if (monster) {
                        char = monster.symbol;
                        cssClass += ` tile-monster tile-monster-${monster.type}`;
                        tileContent = `<div class="monster-sprite monster-${monster.type}"></div>`;
                    }
                    // Check if item is at this position
                    else {
                        const item = items.find(i => !i.pickedUp && i.x === x && i.y === y);
                        if (item) {
                            char = item.symbol;
                            cssClass += ` tile-item tile-item-${item.type.replace('_', '-')}`;
                            tileContent = `<div class="item-sprite item-${item.type.replace('_', '-')}"></div>`;
                        }
                        // Style terrain
                        else {
                            if (char === '#') {
                                cssClass += ' tile-wall';
                                tileContent = '';
                            } else if (char === '.') {
                                cssClass += ' tile-floor';
                                tileContent = '';
                            } else if (char === '+') {
                                cssClass += ' tile-door';
                                tileContent = '';
                            } else if (char === '>') {
                                cssClass += ' tile-stairs-down';
                                tileContent = '<div class="stairs-icon">▼</div>';
                            } else if (char === '<') {
                                cssClass += ' tile-stairs-up';
                                tileContent = '<div class="stairs-icon">▲</div>';
                            }
                        }
                    }
                }

                rowDiv += `<div class="${cssClass}" data-x="${x}" data-y="${y}">${tileContent}</div>`;
            }
            rowDiv += '</div>';
            output += rowDiv;
        }

        this.dungeonGrid.innerHTML = output;
    }

    // Render player status
    renderStatus(player) {
        const stats = player.getStats();

        // HP
        document.getElementById('hp-text').textContent = `${stats.hp}/${stats.maxHp}`;
        document.querySelector('.hp-bar').textContent = player.getHPBar();

        // Level and XP
        document.getElementById('level-text').textContent = stats.level;
        document.getElementById('xp-text').textContent = `${stats.xp}/${stats.xpToNextLevel}`;

        // Combat stats
        document.getElementById('atk-text').textContent = stats.atk;
        document.getElementById('def-text').textContent = stats.def;

        // Gold
        document.getElementById('gold-text').textContent = stats.gold;
    }

    // Render inventory
    renderInventory(player) {
        const inventoryItems = document.getElementById('inventory-items');

        if (player.inventory.length === 0) {
            inventoryItems.innerHTML = '<div style="text-align: center; padding: 20px; color: #0a0;">Inventory is empty</div>';
            return;
        }

        let html = '';
        player.inventory.forEach((item, index) => {
            html += `
                <div class="inventory-item" data-index="${index}">
                    <span>${item.symbol} ${item.name}</span>
                    <span>${item.description}</span>
                </div>
            `;
        });

        inventoryItems.innerHTML = html;

        // Add click handlers to use items
        document.querySelectorAll('.inventory-item').forEach(element => {
            element.addEventListener('click', () => {
                const index = parseInt(element.getAttribute('data-index'));
                this.useInventoryItem(index);
            });
        });
    }

    // Use inventory item (to be called from game)
    useInventoryItem(index) {
        if (window.game) {
            window.game.useInventoryItem(index);
        }
    }

    // Add message to log
    addMessage(text, type = 'info') {
        const message = {
            text: text,
            type: type
        };

        this.messageHistory.push(message);

        // Keep only last N messages
        if (this.messageHistory.length > this.maxMessages) {
            this.messageHistory.shift();
        }

        this.updateMessageLog();
    }

    // Update message log display
    updateMessageLog() {
        let html = '';
        this.messageHistory.forEach(msg => {
            html += `<div class="message message-${msg.type}">› ${msg.text}</div>`;
        });
        this.messages.innerHTML = html;

        // Auto-scroll to bottom
        const logElement = document.getElementById('message-log');
        logElement.scrollTop = logElement.scrollHeight;
    }

    // Clear messages
    clearMessages() {
        this.messageHistory = [];
        this.updateMessageLog();
    }

    // Show screen
    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });

        const screen = document.getElementById(screenId);
        if (screen) {
            screen.classList.add('active');
        }
    }

    // Show game over screen
    showGameOver(player) {
        const stats = player.getStats();
        document.getElementById('gameover-stats').innerHTML = `
            Level: ${stats.level}<br>
            Gold: ${stats.gold}<br>
            Floors Explored: ${window.game ? window.game.currentFloor : 1}
        `;
        this.showScreen('gameover-screen');
    }

    // Show victory screen
    showVictory(player) {
        const stats = player.getStats();
        document.getElementById('victory-stats').innerHTML = `
            Final Level: ${stats.level}<br>
            Gold Collected: ${stats.gold}<br>
            Final HP: ${stats.hp}/${stats.maxHp}
        `;
        this.showScreen('victory-screen');
    }

    // Toggle inventory panel
    toggleInventory(player) {
        const panel = document.getElementById('inventory-panel');
        if (panel.classList.contains('hidden')) {
            panel.classList.remove('hidden');
            this.renderInventory(player);
        } else {
            panel.classList.add('hidden');
        }
    }

    // Hide inventory panel
    hideInventory() {
        document.getElementById('inventory-panel').classList.add('hidden');
    }
}
