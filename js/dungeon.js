// Dungeon Class
class Dungeon {
    constructor(width = 40, height = 25, floor = 1) {
        this.width = width;
        this.height = height;
        this.floor = floor;
        this.tiles = [];
        this.rooms = [];
        this.stairsDown = null;
        this.stairsUp = null;

        this.generate();
    }

    // Generate dungeon
    generate() {
        // Initialize with walls
        this.tiles = [];
        for (let y = 0; y < this.height; y++) {
            this.tiles[y] = [];
            for (let x = 0; x < this.width; x++) {
                this.tiles[y][x] = '#';
            }
        }

        // Generate rooms
        this.rooms = [];
        const numRooms = Math.floor(Math.random() * 5) + 8; // 8-12 rooms

        for (let i = 0; i < numRooms; i++) {
            const roomWidth = Math.floor(Math.random() * 6) + 4; // 4-9
            const roomHeight = Math.floor(Math.random() * 4) + 3; // 3-6
            const x = Math.floor(Math.random() * (this.width - roomWidth - 2)) + 1;
            const y = Math.floor(Math.random() * (this.height - roomHeight - 2)) + 1;

            const newRoom = { x, y, width: roomWidth, height: roomHeight };

            // Check if room overlaps with existing rooms
            let overlap = false;
            for (let room of this.rooms) {
                if (this.roomsOverlap(newRoom, room)) {
                    overlap = true;
                    break;
                }
            }

            if (!overlap) {
                this.createRoom(newRoom);
                this.rooms.push(newRoom);

                // Connect to previous room
                if (this.rooms.length > 1) {
                    const prevRoom = this.rooms[this.rooms.length - 2];
                    this.createCorridor(
                        this.getRoomCenter(prevRoom),
                        this.getRoomCenter(newRoom)
                    );
                }
            }
        }

        // Place stairs
        if (this.rooms.length > 0) {
            const firstRoom = this.rooms[0];
            const lastRoom = this.rooms[this.rooms.length - 1];

            this.stairsUp = this.getRoomCenter(firstRoom);
            this.stairsDown = this.getRoomCenter(lastRoom);

            if (this.floor > 1) {
                this.setTile(this.stairsUp.x, this.stairsUp.y, '<');
            }
            this.setTile(this.stairsDown.x, this.stairsDown.y, '>');
        }
    }

    // Check if two rooms overlap
    roomsOverlap(room1, room2) {
        return !(room1.x + room1.width + 1 < room2.x ||
                 room2.x + room2.width + 1 < room1.x ||
                 room1.y + room1.height + 1 < room2.y ||
                 room2.y + room2.height + 1 < room1.y);
    }

    // Create a room
    createRoom(room) {
        for (let y = room.y; y < room.y + room.height; y++) {
            for (let x = room.x; x < room.x + room.width; x++) {
                this.tiles[y][x] = '.';
            }
        }

        // Add doors at random positions on walls
        const doorCount = Math.floor(Math.random() * 2) + 1;
        for (let i = 0; i < doorCount; i++) {
            if (Math.random() < 0.5) {
                // Vertical door
                const x = Math.random() < 0.5 ? room.x : room.x + room.width - 1;
                const y = room.y + Math.floor(Math.random() * room.height);
                if (y > 0 && y < this.height - 1) {
                    // Don't place door, just mark potential
                }
            } else {
                // Horizontal door
                const x = room.x + Math.floor(Math.random() * room.width);
                const y = Math.random() < 0.5 ? room.y : room.y + room.height - 1;
                if (x > 0 && x < this.width - 1) {
                    // Don't place door, just mark potential
                }
            }
        }
    }

    // Get room center
    getRoomCenter(room) {
        return {
            x: Math.floor(room.x + room.width / 2),
            y: Math.floor(room.y + room.height / 2)
        };
    }

    // Create corridor between two points
    createCorridor(point1, point2) {
        let x = point1.x;
        let y = point1.y;

        // Randomly choose whether to go horizontal or vertical first
        if (Math.random() < 0.5) {
            // Horizontal first
            while (x !== point2.x) {
                this.setTile(x, y, '.');
                x += x < point2.x ? 1 : -1;
            }
            while (y !== point2.y) {
                this.setTile(x, y, '.');
                y += y < point2.y ? 1 : -1;
            }
        } else {
            // Vertical first
            while (y !== point2.y) {
                this.setTile(x, y, '.');
                y += y < point2.y ? 1 : -1;
            }
            while (x !== point2.x) {
                this.setTile(x, y, '.');
                x += x < point2.x ? 1 : -1;
            }
        }
    }

    // Get tile at position
    getTile(x, y) {
        if (x < 0 || x >= this.width || y < 0 || y >= this.height) {
            return '#';
        }
        return this.tiles[y][x];
    }

    // Set tile at position
    setTile(x, y, tile) {
        if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
            this.tiles[y][x] = tile;
        }
    }

    // Get random walkable position
    getRandomWalkablePosition() {
        let x, y;
        let attempts = 0;
        do {
            x = Math.floor(Math.random() * this.width);
            y = Math.floor(Math.random() * this.height);
            attempts++;
        } while (this.getTile(x, y) !== '.' && attempts < 1000);

        return attempts < 1000 ? { x, y } : null;
    }

    // Get spawn position (first room center)
    getSpawnPosition() {
        if (this.rooms.length > 0) {
            return this.getRoomCenter(this.rooms[0]);
        }
        return this.getRandomWalkablePosition();
    }

    // Check if position is walkable
    isWalkable(x, y) {
        const tile = this.getTile(x, y);
        return tile === '.' || tile === '<' || tile === '>';
    }

    // Get dungeon as string (for debugging)
    toString() {
        let str = '';
        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                str += this.tiles[y][x];
            }
            str += '\n';
        }
        return str;
    }
}
