\# Dynamic Wumpus Logic Agent 🤖🧠



\*\*Live Demo:\*\* \[wumpus-logic-agent-sigma.vercel.app](https://wumpus-logic-agent-sigma.vercel.app/)



\## Project Overview

This project is a web-based, Artificial Intelligence pathfinding agent that navigates a dynamically generated Wumpus World grid. Instead of relying on hard-coded movement rules, the agent acts as a strict \*\*Knowledge-Based Agent\*\*. It uses an automated Propositional Logic inference engine to deduce safe paths based purely on environmental percepts.



\## Key Features

\* \*\*Dynamic Environment:\*\* Users can define custom grid dimensions. Pits (\~20% spawn rate) and the Wumpus are placed randomly at the start of every episode.

\* \*\*Knowledge Base (KB):\*\* The agent maintains a stateful KB. As it moves, it receives percepts (Breeze, Stench) and actively translates these rules into Conjunctive Normal Form (CNF) clauses.

\* \*\*Resolution Refutation:\*\* Before moving to an unknown cell, the agent queries the KB. It performs an automated resolution check (looking for a contradiction) to mathematically prove a cell is safe before entering.

\* \*\*Real-Time Visualization:\*\* Highlights safe cells (Green), unknown cells (Gray), and hazards (Red) as the agent dynamically expands its safe frontier.

\* \*\*Metrics Dashboard:\*\* Tracks active percepts and counts the total inference steps processed by the logic engine.



\## Algorithmic Approach

The core logic engine is built entirely in Vanilla JavaScript to run seamlessly in the browser. 

1\. \*\*TELL:\*\* When a percept is received (e.g., `\~Breeze`), the engine deduces rules about adjacent cells (e.g., `\~Pit\_adj`) and pushes them to the CNF array.

2\. \*\*ASK:\*\* To prove a target cell `(x, y)` is safe, the agent asks if `\~Pit\_x\_y ∧ \~Wumpus\_x\_y` is true based on current clauses.



\## Technology Stack

\* \*\*Frontend:\*\* HTML5, CSS3

\* \*\*Logic Engine:\*\* Vanilla JavaScript (ES6)

\* \*\*Deployment:\*\* Vercel



\## How to Run Locally

1\. Clone the repository: `git clone https://github.com/MalikAlyan/wumpus-logic-agent.git`

2\. Navigate to the project directory.

3\. Open `index.html` directly in any modern web browser (no local server required).

