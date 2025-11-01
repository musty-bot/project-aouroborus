const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');
const cors = require('cors');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.static('.')); // Serve from current directory
app.use(express.json());

// Scenario data
const scenarios = {
  'hiring-bias': {
    name: "AI Hiring Algorithm Bias Detection",
    steps: [
      { pillar: 'system', message: '🚨 INITIATING THREAT ASSESSMENT PROTOCOL...', delay: 1000 },
      { pillar: 'conscience', message: 'BIAS DETECTED: 8.3% disparity in candidate selection based on geographic data', delay: 2000 },
      { pillar: 'sentinel', message: 'SECURITY FLAG: Reputational risk identified. Scanning for data poisoning...', delay: 1500 },
      { pillar: 'bridge', message: 'INCLUSION IMPACT: This bias violates our global talent access principles', delay: 1800 },
      { pillar: 'steward', message: 'ENVIRONMENTAL COST: Retraining estimate - 12.5 kgCO2e (0.5% of budget)', delay: 1200 },
      { pillar: 'orchestrator', message: 'COUNCIL DECISION: VETO UPHELD. Deployment halted. Human oversight required.', delay: 2500 }
    ]
  },
  'security-breach': {
    name: "Zero-Day Exploit Response",
    steps: [
      { pillar: 'system', message: '🔍 DETECTING ANOMALOUS NETWORK PATTERNS...', delay: 1000 },
      { pillar: 'sentinel', message: 'CRITICAL: Zero-day exploit attempting privilege escalation', delay: 1500 },
      { pillar: 'conscience', message: 'PRIVACY CHECK: User data protection protocols engaged', delay: 1200 },
      { pillar: 'bridge', message: 'ACCESSIBILITY: Ensuring security measures dont block assistive tech', delay: 1800 },
      { pillar: 'steward', message: 'RESOURCE ALLOCATION: Prioritizing compute for threat neutralization', delay: 1000 },
      { pillar: 'orchestrator', message: 'ACTION: Automated containment initiated. Systems isolated.', delay: 2000 }
    ]
  }
};

// Socket.io connection
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  socket.on('start-scenario', (scenarioId) => {
    const scenario = scenarios[scenarioId];
    if (scenario) {
      executeScenario(socket, scenario);
    }
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

function executeScenario(socket, scenario) {
  let stepIndex = 0;
  
  function executeNextStep() {
    if (stepIndex < scenario.steps.length) {
      const step = scenario.steps[stepIndex];
      
      setTimeout(() => {
        socket.emit('pillar-response', {
          pillar: step.pillar,
          message: step.message,
          timestamp: new Date().toISOString()
        });
        
        stepIndex++;
        executeNextStep();
      }, step.delay);
    }
  }
  
  executeNextStep();
}

// Routes
app.get('/api/scenarios', (req, res) => {
  res.json(Object.keys(scenarios).map(id => ({
    id,
    name: scenarios[id].name
  })));
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

server.listen(PORT, () => {
  console.log(`🚀 AEGIS Prototype running at http://localhost:${PORT}`);
});