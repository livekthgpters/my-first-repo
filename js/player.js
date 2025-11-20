// Player Class
class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.maxHp = 100;
        this.hp = 100;
        this.atk = 10;
        this.def = 5;
        this.level = 1;
        this.xp = 0;
        this.xpToNextLevel = 100;
        this.gold = 0;
        this.inventory = [];
        this.symbol = '@';
    }

    // Move player
    move(dx, dy, dungeon) {
        const newX = this.x + dx;
        const newY = this.y + dy;

        // Check bounds
        if (newX < 0 || newX >= dungeon.width || newY < 0 || newY >= dungeon.height) {
            return false;
        }

        // Check if tile is walkable
        const tile = dungeon.getTile(newX, newY);
        if (tile === '#') { // Wall
            return false;
        }

        // Update position
        this.x = newX;
        this.y = newY;
        return true;
    }

    // Take damage
    takeDamage(damage) {
        const actualDamage = Math.max(1, damage - this.def);
        this.hp -= actualDamage;
        return actualDamage;
    }

    // Attack a monster
    attack(monster) {
        const damage = Math.max(1, this.atk - monster.def);
        monster.takeDamage(damage);
        return damage;
    }

    // Heal
    heal(amount) {
        this.hp = Math.min(this.maxHp, this.hp + amount);
    }

    // Gain experience
    gainXP(amount) {
        this.xp += amount;

        // Check for level up
        while (this.xp >= this.xpToNextLevel) {
            this.levelUp();
        }
    }

    // Level up
    levelUp() {
        this.level++;
        this.xp -= this.xpToNextLevel;
        this.xpToNextLevel = Math.floor(this.xpToNextLevel * 1.5);

        // Increase stats
        this.maxHp += 20;
        this.hp = this.maxHp; // Full heal on level up
        this.atk += 3;
        this.def += 2;

        return true;
    }

    // Add item to inventory
    addItem(item) {
        this.inventory.push(item);
    }

    // Use item
    useItem(index) {
        if (index >= 0 && index < this.inventory.length) {
            const item = this.inventory[index];
            const result = item.use(this);

            // Remove consumable items
            if (item.consumable) {
                this.inventory.splice(index, 1);
            }

            return result;
        }
        return null;
    }

    // Collect gold
    collectGold(amount) {
        this.gold += amount;
    }

    // Get HP percentage for display
    getHPPercentage() {
        return Math.max(0, this.hp / this.maxHp);
    }

    // Get HP bar string
    getHPBar() {
        const barLength = 10;
        const filled = Math.round(this.getHPPercentage() * barLength);
        const empty = barLength - filled;
        return '█'.repeat(filled) + '░'.repeat(empty);
    }

    // Check if alive
    isAlive() {
        return this.hp > 0;
    }

    // Get player stats as object
    getStats() {
        return {
            hp: this.hp,
            maxHp: this.maxHp,
            atk: this.atk,
            def: this.def,
            level: this.level,
            xp: this.xp,
            xpToNextLevel: this.xpToNextLevel,
            gold: this.gold
        };
    }
}
