// Main Game Class
class Game {
    constructor() {
        this.renderer = new Renderer();
        this.player = null;
        this.dungeon = null;
        this.monsters = [];
        this.items = [];
        this.currentFloor = 1;
        this.maxFloors = 5;
        this.gameRunning = false;
        this.turnMode = true; // Turn-based mode

        this.init();
    }

    // Initialize game
    init() {
        // Show title screen
        this.renderer.showScreen('title-screen');

        // Setup event listeners
        this.setupEventListeners();
    }

    // Setup event listeners
    setupEventListeners() {
        // Title screen buttons
        document.getElementById('new-game-btn').addEventListener('click', () => {
            this.startNewGame();
        });

        document.getElementById('controls-btn').addEventListener('click', () => {
            document.querySelector('.menu').classList.add('hidden');
            document.getElementById('controls-info').classList.remove('hidden');
        });

        document.getElementById('back-btn').addEventListener('click', () => {
            document.querySelector('.menu').classList.remove('hidden');
            document.getElementById('controls-info').classList.add('hidden');
        });

        // Game over / Victory buttons
        document.getElementById('restart-btn').addEventListener('click', () => {
            this.startNewGame();
        });

        document.getElementById('victory-restart-btn').addEventListener('click', () => {
            this.startNewGame();
        });

        // Inventory close button
        document.getElementById('close-inventory-btn').addEventListener('click', () => {
            this.renderer.hideInventory();
        });

        // Keyboard controls
        document.addEventListener('keydown', (e) => {
            if (!this.gameRunning) return;

            // Prevent default for game keys
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'i', 'I'].includes(e.key)) {
                e.preventDefault();
            }

            this.handleInput(e.key);
        });
    }

    // Start new game
    startNewGame() {
        this.currentFloor = 1;
        this.gameRunning = true;

        // Create new dungeon
        this.generateFloor(this.currentFloor);

        // Show game screen
        this.renderer.showScreen('game-screen');
        this.renderer.clearMessages();
        this.renderer.addMessage('Welcome to the dungeon! Defeat the boss on floor 5!', 'info');
        this.renderer.addMessage(`Floor ${this.currentFloor}`, 'info');

        // Initial render
        this.render();
    }

    // Generate floor
    generateFloor(floor) {
        // Create dungeon
        this.dungeon = new Dungeon(40, 25, floor);

        // Create or move player
        const spawnPos = this.dungeon.getSpawnPosition();
        if (!this.player) {
            this.player = new Player(spawnPos.x, spawnPos.y);
        } else {
            this.player.x = spawnPos.x;
            this.player.y = spawnPos.y;
        }

        // Spawn monsters
        const monsterCount = 5 + floor * 2;
        this.monsters = MonsterSpawner.spawnForFloor(floor, this.dungeon, monsterCount);

        // Spawn items
        const itemCount = 3 + floor;
        this.items = ItemSpawner.spawnForFloor(floor, this.dungeon, itemCount);
    }

    // Handle input
    handleInput(key) {
        let moved = false;
        let dx = 0;
        let dy = 0;

        // Movement
        switch(key) {
            case 'ArrowUp':
            case 'w':
            case 'W':
                dy = -1;
                break;
            case 'ArrowDown':
            case 's':
            case 'S':
                dy = 1;
                break;
            case 'ArrowLeft':
            case 'a':
            case 'A':
                dx = -1;
                break;
            case 'ArrowRight':
            case 'd':
            case 'D':
                dx = 1;
                break;
            case ' ':
                this.pickupItem();
                this.render();
                return;
            case 'i':
            case 'I':
                this.renderer.toggleInventory(this.player);
                return;
            case '>':
                this.useStairs('>');
                return;
            case '<':
                this.useStairs('<');
                return;
        }

        if (dx !== 0 || dy !== 0) {
            // Check for monster at target position
            const targetX = this.player.x + dx;
            const targetY = this.player.y + dy;
            const monster = this.getMonsterAt(targetX, targetY);

            if (monster && monster.alive) {
                // Attack monster
                this.playerAttack(monster);
                moved = true;
            } else {
                // Try to move
                moved = this.player.move(dx, dy, this.dungeon);
            }

            if (moved) {
                // Check for stairs
                const tile = this.dungeon.getTile(this.player.x, this.player.y);
                if (tile === '>') {
                    this.renderer.addMessage('Press > to go down the stairs', 'info');
                } else if (tile === '<') {
                    this.renderer.addMessage('Press < to go up the stairs', 'info');
                }

                // Monster turn
                if (this.turnMode) {
                    this.monsterTurn();
                }

                // Auto-pickup gold
                this.autoPickupGold();
            }

            this.render();
        }
    }

    // Player attacks monster
    playerAttack(monster) {
        const damage = this.player.attack(monster);
        this.renderer.addMessage(`You hit the ${monster.name} for ${damage} damage!`, 'combat');

        if (!monster.alive) {
            this.renderer.addMessage(`The ${monster.name} is defeated!`, 'combat');
            this.player.gainXP(monster.xpReward);
            this.player.collectGold(monster.goldReward);
            this.renderer.addMessage(`Gained ${monster.xpReward} XP and ${monster.goldReward} gold!`, 'item');

            // Check for level up
            if (this.player.xp >= this.player.xpToNextLevel) {
                this.renderer.addMessage(`LEVEL UP! You are now level ${this.player.level}!`, 'levelup');
            }

            // Check if boss was defeated
            if (monster.type === 'boss') {
                this.victory();
            }
        }
    }

    // Monster turn
    monsterTurn() {
        for (let monster of this.monsters) {
            if (!monster.alive) continue;

            // Check if adjacent to player
            const dx = Math.abs(monster.x - this.player.x);
            const dy = Math.abs(monster.y - this.player.y);

            if (dx <= 1 && dy <= 1 && (dx + dy) > 0) {
                // Attack player
                const damage = monster.attack(this.player);
                this.renderer.addMessage(`The ${monster.name} hits you for ${damage} damage!`, 'combat');

                // Check if player died
                if (!this.player.isAlive()) {
                    this.gameOver();
                    return;
                }
            } else {
                // Move towards player
                monster.moveTowards(this.player, this.dungeon, this.monsters);
            }
        }
    }

    // Get monster at position
    getMonsterAt(x, y) {
        return this.monsters.find(m => m.alive && m.x === x && m.y === y);
    }

    // Pickup item
    pickupItem() {
        const item = this.items.find(i => !i.pickedUp && i.x === this.player.x && i.y === this.player.y);

        if (item) {
            item.pickedUp = true;

            // Auto-use treasure items
            if (item.type === 'gold' || item.type === 'gem') {
                const result = item.use(this.player);
                this.renderer.addMessage(result, 'item');
            } else {
                // Add to inventory
                this.player.addItem(item);
                this.renderer.addMessage(`Picked up ${item.name}!`, 'item');

                // Auto-equip equipment
                if (!item.consumable && this.player.inventory.length === 1) {
                    this.useInventoryItem(0);
                }
            }
        } else {
            this.renderer.addMessage('Nothing to pick up here.', 'info');
        }
    }

    // Auto pickup gold
    autoPickupGold() {
        const item = this.items.find(i => !i.pickedUp && i.x === this.player.x && i.y === this.player.y);

        if (item && (item.type === 'gold' || item.type === 'gem')) {
            this.pickupItem();
        }
    }

    // Use inventory item
    useInventoryItem(index) {
        const result = this.player.useItem(index);
        if (result) {
            this.renderer.addMessage(result, 'item');
            this.renderer.renderInventory(this.player);
            this.render();
        }
    }

    // Use stairs
    useStairs(direction) {
        const currentTile = this.dungeon.getTile(this.player.x, this.player.y);

        if (direction === '>' && currentTile === '>') {
            // Go down
            if (this.currentFloor < this.maxFloors) {
                this.currentFloor++;
                this.renderer.addMessage(`Descending to floor ${this.currentFloor}...`, 'info');
                this.generateFloor(this.currentFloor);
                this.render();
            } else {
                this.renderer.addMessage('This is the deepest floor!', 'info');
            }
        } else if (direction === '<' && currentTile === '<') {
            // Go up
            if (this.currentFloor > 1) {
                this.currentFloor--;
                this.renderer.addMessage(`Ascending to floor ${this.currentFloor}...`, 'info');
                this.generateFloor(this.currentFloor);
                this.render();
            }
        }
    }

    // Render game state
    render() {
        this.renderer.render({
            dungeon: this.dungeon,
            player: this.player,
            monsters: this.monsters,
            items: this.items
        });
    }

    // Game over
    gameOver() {
        this.gameRunning = false;
        this.renderer.addMessage('You have been defeated!', 'combat');
        setTimeout(() => {
            this.renderer.showGameOver(this.player);
        }, 1000);
    }

    // Victory
    victory() {
        this.gameRunning = false;
        this.renderer.addMessage('You defeated the boss! Victory!', 'levelup');
        setTimeout(() => {
            this.renderer.showVictory(this.player);
        }, 1000);
    }
}

// Initialize game when DOM is loaded
let game;
document.addEventListener('DOMContentLoaded', () => {
    game = new Game();
    window.game = game; // Make accessible for debugging
});
