// Item Class
class Item {
    constructor(type, x, y) {
        this.type = type;
        this.x = x;
        this.y = y;
        this.pickedUp = false;

        // Set properties based on type
        const itemData = Item.ITEM_TYPES[type];
        this.name = itemData.name;
        this.symbol = itemData.symbol;
        this.consumable = itemData.consumable;
        this.effect = itemData.effect;
        this.description = itemData.description;
    }

    // Item type definitions
    static ITEM_TYPES = {
        // Potions
        hp_potion: {
            name: 'HP Potion',
            symbol: '!',
            consumable: true,
            description: 'Restores 30 HP',
            effect: (player) => {
                const healAmount = 30;
                const oldHp = player.hp;
                player.heal(healAmount);
                const actualHeal = player.hp - oldHp;
                return `Healed ${actualHeal} HP!`;
            }
        },
        str_potion: {
            name: 'Strength Potion',
            symbol: '!',
            consumable: true,
            description: 'Permanently increases ATK by 2',
            effect: (player) => {
                player.atk += 2;
                return 'ATK increased by 2!';
            }
        },

        // Equipment
        sword: {
            name: 'Iron Sword',
            symbol: ')',
            consumable: false,
            description: 'A sturdy sword (ATK +5)',
            effect: (player) => {
                player.atk += 5;
                return 'Equipped Iron Sword! ATK +5';
            }
        },
        armor: {
            name: 'Iron Armor',
            symbol: ']',
            consumable: false,
            description: 'Protective armor (DEF +5)',
            effect: (player) => {
                player.def += 5;
                return 'Equipped Iron Armor! DEF +5';
            }
        },
        ring: {
            name: 'Ring of Vitality',
            symbol: '=',
            consumable: false,
            description: 'Increases max HP by 20',
            effect: (player) => {
                player.maxHp += 20;
                player.hp += 20;
                return 'Equipped Ring of Vitality! Max HP +20';
            }
        },

        // Treasure
        gold: {
            name: 'Gold',
            symbol: '$',
            consumable: true,
            description: 'Shiny gold coins',
            effect: (player) => {
                const amount = Math.floor(Math.random() * 50) + 50;
                player.collectGold(amount);
                return `Collected ${amount} gold!`;
            }
        },
        gem: {
            name: 'Gem',
            symbol: '&',
            consumable: true,
            description: 'A precious gemstone',
            effect: (player) => {
                const amount = Math.floor(Math.random() * 200) + 300;
                player.collectGold(amount);
                return `Collected a gem worth ${amount} gold!`;
            }
        }
    };

    // Use item
    use(player) {
        if (this.effect) {
            return this.effect(player);
        }
        return null;
    }

    // Get item info
    getInfo() {
        return {
            name: this.name,
            symbol: this.symbol,
            description: this.description,
            consumable: this.consumable
        };
    }
}

// Item spawner utility
class ItemSpawner {
    static spawnForFloor(floor, dungeon, count = 3) {
        const items = [];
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
                items.push(new Item(type, x, y));
            }
        }

        return items;
    }

    static getSpawnableTypes(floor) {
        const common = ['hp_potion', 'gold'];
        const uncommon = ['str_potion', 'sword', 'armor'];
        const rare = ['ring', 'gem'];

        let types = [...common];

        if (floor >= 2) {
            types.push(...uncommon);
        }

        if (floor >= 4) {
            types.push(...rare);
        }

        return types;
    }

    // Spawn items at specific position
    static spawnAt(type, x, y) {
        return new Item(type, x, y);
    }
}
