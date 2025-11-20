// Monster Class
class Monster {
    constructor(type, x, y) {
        this.type = type;
        this.x = x;
        this.y = y;
        this.alive = true;

        // Set stats based on type
        const stats = Monster.MONSTER_TYPES[type];
        this.name = stats.name;
        this.symbol = stats.symbol;
        this.maxHp = stats.hp;
        this.hp = stats.hp;
        this.atk = stats.atk;
        this.def = stats.def;
        this.xpReward = stats.xp;
        this.goldReward = stats.gold || 0;
    }

    // Monster type definitions
    static MONSTER_TYPES = {
        slime: {
            name: 'Slime',
            symbol: 's',
            hp: 20,
            atk: 5,
            def: 2,
            xp: 10,
            gold: 5
        },
        goblin: {
            name: 'Goblin',
            symbol: 'g',
            hp: 35,
            atk: 8,
            def: 3,
            xp: 20,
            gold: 10
        },
        orc: {
            name: 'Orc',
            symbol: 'o',
            hp: 50,
            atk: 12,
            def: 5,
            xp: 35,
            gold: 20
        },
        dragon: {
            name: 'Dragon',
            symbol: 'D',
            hp: 100,
            atk: 20,
            def: 10,
            xp: 100,
            gold: 100
        },
        boss: {
            name: 'Boss',
            symbol: 'B',
            hp: 200,
            atk: 25,
            def: 15,
            xp: 500,
            gold: 500
        }
    };

    // Take damage
    takeDamage(damage) {
        const actualDamage = Math.max(1, damage);
        this.hp -= actualDamage;

        if (this.hp <= 0) {
            this.hp = 0;
            this.alive = false;
        }

        return actualDamage;
    }

    // Attack player
    attack(player) {
        const damage = Math.max(1, this.atk - player.def);
        player.takeDamage(damage);
        return damage;
    }

    // Move towards player (simple AI)
    moveTowards(player, dungeon, monsters) {
        if (!this.alive) return;

        // Calculate distance to player
        const dx = player.x - this.x;
        const dy = player.y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        // Only move if player is within 5 tiles
        if (distance > 5) return;

        // Determine move direction
        let moveX = 0;
        let moveY = 0;

        if (Math.abs(dx) > Math.abs(dy)) {
            moveX = dx > 0 ? 1 : -1;
        } else {
            moveY = dy > 0 ? 1 : -1;
        }

        const newX = this.x + moveX;
        const newY = this.y + moveY;

        // Check if new position is valid
        if (this.canMoveTo(newX, newY, dungeon, monsters)) {
            this.x = newX;
            this.y = newY;
        } else if (moveX !== 0 && moveY !== 0) {
            // Try alternative move
            if (this.canMoveTo(this.x + moveX, this.y, dungeon, monsters)) {
                this.x += moveX;
            } else if (this.canMoveTo(this.x, this.y + moveY, dungeon, monsters)) {
                this.y += moveY;
            }
        }
    }

    // Check if can move to position
    canMoveTo(x, y, dungeon, monsters) {
        // Check bounds
        if (x < 0 || x >= dungeon.width || y < 0 || y >= dungeon.height) {
            return false;
        }

        // Check tile
        const tile = dungeon.getTile(x, y);
        if (tile === '#') {
            return false;
        }

        // Check for other monsters
        for (let monster of monsters) {
            if (monster.alive && monster !== this && monster.x === x && monster.y === y) {
                return false;
            }
        }

        return true;
    }

    // Check if alive
    isAlive() {
        return this.alive;
    }

    // Get monster info
    getInfo() {
        return {
            name: this.name,
            hp: this.hp,
            maxHp: this.maxHp,
            atk: this.atk,
            def: this.def
        };
    }
}

// Monster spawner utility
class MonsterSpawner {
    static spawnForFloor(floor, dungeon, count = 5) {
        const monsters = [];
        const spawnableTypes = this.getSpawnableTypes(floor);

        for (let i = 0; i < count; i++) {
            // Find random walkable position
            let x, y;
            let attempts = 0;
            do {
                x = Math.floor(Math.random() * dungeon.width);
                y = Math.floor(Math.random() * dungeon.height);
                attempts++;
            } while (dungeon.getTile(x, y) !== '.' && attempts < 100);

            if (attempts < 100) {
                const type = spawnableTypes[Math.floor(Math.random() * spawnableTypes.length)];
                monsters.push(new Monster(type, x, y));
            }
        }

        return monsters;
    }

    static getSpawnableTypes(floor) {
        if (floor <= 1) {
            return ['slime'];
        } else if (floor === 2) {
            return ['slime', 'goblin'];
        } else if (floor === 3) {
            return ['goblin', 'orc'];
        } else if (floor === 4) {
            return ['orc', 'dragon'];
        } else {
            return ['dragon', 'boss'];
        }
    }
}
