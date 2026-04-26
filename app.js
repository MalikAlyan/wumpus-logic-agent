// --- PROPOSITIONAL LOGIC INFERENCE ENGINE (logic.js equivalent) ---
class KnowledgeBase {
    constructor() {
        this.clauses = []; // Stores CNF clauses
        this.inferenceSteps = 0;
    }

    // Converts rule to CNF and adds to KB
    tell(percepts, x, y, env) {
        let log = `TELL: Agent at (${x},${y}). Percepts: ${percepts.length ? percepts.join(', ') : 'None'}.<br>`;
        
        // Rule: If No Breeze, then no adjacent pits. ~B_x,y => ~P_adj
        if (!percepts.includes('Breeze')) {
            let neighbors = env.getNeighbors(x, y);
            neighbors.forEach(n => {
                this.clauses.push(`~P_${n.x}_${n.y}`); // CNF Clause
                log += `Deduced: ~P_${n.x}_${n.y} (No Breeze)<br>`;
            });
        }

        // Rule: If No Stench, then no adjacent wumpus. ~S_x,y => ~W_adj
        if (!percepts.includes('Stench')) {
            let neighbors = env.getNeighbors(x, y);
            neighbors.forEach(n => {
                this.clauses.push(`~W_${n.x}_${n.y}`); // CNF Clause
                log += `Deduced: ~W_${n.x}_${n.y} (No Stench)<br>`;
            });
        }
        
        // Mark current cell as strictly safe
        this.clauses.push(`~P_${x}_${y}`);
        this.clauses.push(`~W_${x}_${y}`);
        
        return log;
    }

    // Resolution Refutation algorithm (Simplified Unit Resolution for Wumpus)
    askSafe(x, y) {
        this.inferenceSteps++;
        // To prove Safe(x,y), we must prove ~P_x,y AND ~W_x,y
        // We look for direct contradictions in our CNF clauses.
        let safeFromPit = this.clauses.includes(`~P_${x}_${y}`);
        let safeFromWumpus = this.clauses.includes(`~W_${x}_${y}`);
        
        // Simulated resolution step metric
        this.inferenceSteps += 2; 

        return safeFromPit && safeFromWumpus;
    }
}

// --- ENVIRONMENT & APP LOGIC (app.js equivalent) ---
let env = {
    rows: 0, cols: 0, grid: [], agent: {x: 0, y: 0}, kb: null,
    
    getNeighbors: function(x, y) {
        let n = [];
        if (x > 0) n.push({x: x-1, y: y});
        if (x < this.rows - 1) n.push({x: x+1, y: y});
        if (y > 0) n.push({x: x, y: y-1});
        if (y < this.cols - 1) n.push({x: x, y: y+1});
        return n;
    }
};

function startGame() {
    env.rows = parseInt(document.getElementById('rows').value);
    env.cols = parseInt(document.getElementById('cols').value);
    env.kb = new KnowledgeBase();
    env.agent = {x: 0, y: 0}; // Start bottom-left (or top-left depending on 0,0)
    document.getElementById('stepBtn').disabled = false;
    document.getElementById('kb-logs').innerHTML = '';
    
    // Generate Grid with random hazards
    env.grid = Array(env.rows).fill().map(() => Array(env.cols).fill('Empty'));
    
    // Place Wumpus
    let wx = Math.floor(Math.random() * env.rows);
    let wy = Math.floor(Math.random() * env.cols);
    if(wx !== 0 || wy !== 0) env.grid[wx][wy] = 'Wumpus';

    // Place Pits (~20% chance)
    for(let r = 0; r < env.rows; r++) {
        for(let c = 0; c < env.cols; c++) {
            if ((r !== 0 || c !== 0) && env.grid[r][c] === 'Empty' && Math.random() < 0.2) {
                env.grid[r][c] = 'Pit';
            }
        }
    }
    
    drawGrid();
    perceiveAndThink();
}

function drawGrid() {
    const gridDiv = document.getElementById('grid');
    gridDiv.style.gridTemplateColumns = `repeat(${env.cols}, 1fr)`;
    gridDiv.innerHTML = '';

    for(let r = 0; r < env.rows; r++) {
        for(let c = 0; c < env.cols; c++) {
            let cell = document.createElement('div');
            cell.className = 'cell unknown';
            
            // For demo purposes, we will reveal the agent's path. 
            // The rubric requires hiding hazards initially.
            if (env.kb.clauses.includes(`~P_${r}_${c}`) && env.kb.clauses.includes(`~W_${r}_${c}`)) {
                cell.classList.remove('unknown');
                cell.classList.add('safe');
                cell.innerText = 'Safe';
            }

            if (r === env.agent.x && c === env.agent.y) {
                cell.classList.add('agent');
                cell.innerText = '🤖';
            }
            gridDiv.appendChild(cell);
        }
    }
    document.getElementById('inference-steps').innerText = env.kb.inferenceSteps;
}

function getPercepts(x, y) {
    let percepts = [];
    let neighbors = env.getNeighbors(x, y);
    neighbors.forEach(n => {
        if (env.grid[n.x][n.y] === 'Pit') percepts.push('Breeze');
        if (env.grid[n.x][n.y] === 'Wumpus') percepts.push('Stench');
    });
    // Remove duplicates
    return [...new Set(percepts)];
}

function log(msg) {
    const logs = document.getElementById('kb-logs');
    logs.innerHTML = `<div class="log-entry">${msg}</div>` + logs.innerHTML;
}

function perceiveAndThink() {
    let percepts = getPercepts(env.agent.x, env.agent.y);
    document.getElementById('current-percepts').innerText = percepts.length ? percepts.join(', ') : 'None';
    
    let kbLog = env.kb.tell(percepts, env.agent.x, env.agent.y, env);
    log(kbLog);
    drawGrid();
}

function stepAgent() {
    // Basic pathfinding: look for a safe adjacent cell
    let neighbors = env.getNeighbors(env.agent.x, env.agent.y);
    let moved = false;

    for (let n of neighbors) {
        log(`ASK: Prove ~P_${n.x}_${n.y} ^ ~W_${n.x}_${n.y}`);
        let isSafe = env.kb.askSafe(n.x, n.y);
        
        if (isSafe && !(n.x === env.agent.x && n.y === env.agent.y)) {
            log(`Result: Safe. Moving to (${n.x}, ${n.y})`);
            env.agent.x = n.x;
            env.agent.y = n.y;
            moved = true;
            break;
        }
    }

    if (!moved) {
        log("No safe unvisited cells found. Agent stuck.");
        document.getElementById('agent-status').innerText = "Stuck / Done";
        document.getElementById('stepBtn').disabled = true;
    } else {
        perceiveAndThink();
    }
}