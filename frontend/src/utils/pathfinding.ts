export interface Point {
    x: number;
    y: number;
}

class Node {
    public x: number;
    public y: number;
    public g: number;
    public h: number;
    public f: number;
    public parent: Node | null;

    constructor(
        x: number,
        y: number,
        g: number = 0,
        h: number = 0,
        f: number = 0,
        parent: Node | null = null
    ) {
        this.x = x;
        this.y = y;
        this.g = g;
        this.h = h;
        this.f = f;
        this.parent = parent;
    }
}

export type PathAlgorithm = 'A_STAR' | 'DIJKSTRA' | 'BFS';

export function findPath(
    start: Point,
    end: Point,
    width: number,
    height: number,
    isObstacle: (x: number, y: number) => boolean,
    algorithm: PathAlgorithm = 'A_STAR'
): Point[] {
    const openList: Node[] = [];
    const closedList: Set<string> = new Set();

    const startNode = new Node(start.x, start.y);
    const endNode = new Node(end.x, end.y);

    openList.push(startNode);

    while (openList.length > 0) {
        // Find node with lowest f (or lowest g for BFS/Dijkstra)
        let lowIdx = 0;
        for (let i = 0; i < openList.length; i++) {
            if (algorithm === 'A_STAR') {
                if (openList[i].f < openList[lowIdx].f) lowIdx = i;
            } else {
                if (openList[i].g < openList[lowIdx].g) lowIdx = i;
            }
        }

        const currentNode = openList[lowIdx];

        // Found the path
        if (currentNode.x === endNode.x && currentNode.y === endNode.y) {
            let curr: Node | null = currentNode;
            const path: Point[] = [];
            while (curr) {
                path.push({ x: curr.x, y: curr.y });
                curr = curr.parent;
            }
            return path.reverse();
        }

        // Move current node from open to closed
        openList.splice(lowIdx, 1);
        closedList.add(`${currentNode.x},${currentNode.y}`);

        // Neighbors (8 directions or 4? User said "ô 1x1 là 1 điểm", usually 4 or 8. Let's do 4 for simplicity first, or 8 if diagonal is okay)
        // 4 directions: Up, Down, Left, Right
        const neighbors = [
            { x: 0, y: -1 },
            { x: 0, y: 1 },
            { x: -1, y: 0 },
            { x: 1, y: 0 },
            // Optional: Diaternals
            { x: -1, y: -1 },
            { x: 1, y: -1 },
            { x: -1, y: 1 },
            { x: 1, y: 1 },
        ];

        for (const neighbor of neighbors) {
            const nextX = currentNode.x + neighbor.x;
            const nextY = currentNode.y + neighbor.y;

            // Check bounds
            if (nextX < 0 || nextX >= width || nextY < 0 || nextY >= height) continue;

            // Check if closed
            if (closedList.has(`${nextX},${nextY}`)) continue;

            // Check if obstacle
            if (isObstacle(nextX, nextY)) continue;

            let gScore = currentNode.g + (neighbor.x !== 0 && neighbor.y !== 0 ? 1.414 : 1);
            
            // For BFS, we treat all steps as equal cost
            if (algorithm === 'BFS') {
                gScore = currentNode.g + 1;
            }

            let hScore = 0;
            if (algorithm === 'A_STAR') {
                hScore = Math.abs(nextX - endNode.x) + Math.abs(nextY - endNode.y); // Manhattan
            }
            
            const fScore = gScore + hScore;

            let existingNode = openList.find(n => n.x === nextX && n.y === nextY);

            if (!existingNode) {
                openList.push(new Node(nextX, nextY, gScore, hScore, fScore, currentNode));
            } else if (gScore < existingNode.g) {
                existingNode.g = gScore;
                existingNode.f = fScore;
                existingNode.parent = currentNode;
            }
        }
        
        // Safety break for very large paths
        if (closedList.size > 10000) break;
    }

    return []; // No path found
}

export interface PathInstruction {
    action: 'START' | 'STRAIGHT' | 'LEFT' | 'RIGHT' | 'FINISH';
    distance: number;
    text: string;
}

export function getPathInstructions(path: Point[]): PathInstruction[] {
    if (path.length < 2) return [];

    const instructions: PathInstruction[] = [];
    const segments: { dx: number, dy: number, length: number }[] = [];

    // Step 1: Group into straight segments
    let currentDx = path[1].x - path[0].x;
    let currentDy = path[1].y - path[0].y;
    let currentLen = Math.sqrt(currentDx * currentDx + currentDy * currentDy);

    for (let i = 2; i < path.length; i++) {
        const dx = path[i].x - path[i-1].x;
        const dy = path[i].y - path[i-1].y;
        const len = Math.sqrt(dx * dx + dy * dy);

        // Check if direction is same (avoid precision issues with small epsilon)
        const isSameDirection = Math.abs(dx * currentDy - dy * currentDx) < 0.1 && 
                               (dx * currentDx + dy * currentDy) > 0;

        if (isSameDirection) {
            currentLen += len;
        } else {
            segments.push({ dx: currentDx, dy: currentDy, length: currentLen });
            currentDx = dx;
            currentDy = dy;
            currentLen = len;
        }
    }
    segments.push({ dx: currentDx, dy: currentDy, length: currentLen });

    // Step 2: Generate text instructions
    instructions.push({
        action: 'START',
        distance: Math.round(segments[0].length),
        text: `Bắt đầu đi thẳng ${Math.round(segments[0].length)}m`
    });

    for (let i = 1; i < segments.length; i++) {
        const prev = segments[i-1];
        const curr = segments[i];

        // Cross product to find turn direction
        // In canvas coords (y down), positive cross product is Right turn
        const crossProduct = prev.dx * curr.dy - prev.dy * curr.dx;
        
        let action: 'LEFT' | 'RIGHT' | 'STRAIGHT' = 'STRAIGHT';
        let turnText = 'Đi thẳng';

        if (crossProduct > 0) {
            action = 'RIGHT';
            turnText = 'Rẽ phải';
        } else if (crossProduct < 0) {
            action = 'LEFT';
            turnText = 'Rẽ trái';
        }

        instructions.push({
            action,
            distance: Math.round(curr.length),
            text: `${turnText} và đi tiếp ${Math.round(curr.length)}m`
        });
    }

    instructions.push({
        action: 'FINISH',
        distance: 0,
        text: 'Bạn đã đến nơi'
    });

    return instructions;
}
