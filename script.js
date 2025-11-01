class AegisPrototype {
    constructor() {
        this.socket = io();
        this.currentScenario = null;
        this.isRunning = false;
        this.activePillarDetail = null;
        
        this.initializeSocket();
        this.initializeEventListeners();
        this.setupPillarDetails();
        this.startLiveDataUpdates();
        this.createPillarDetailOverlay();
    }

    initializeSocket() {
        this.socket.on('connect', () => {
            this.addLogEntry('system', 'Real-time connection established with AEGIS core');
        });

        this.socket.on('pillar-response', (data) => {
            this.handlePillarResponse(data);
        });

        this.socket.on('disconnect', () => {
            this.addLogEntry('system', 'WARNING: Connection to AEGIS core lost');
        });
    }

    initializeEventListeners() {
        // Scenario buttons
        document.querySelectorAll('.scenario-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const scenarioId = e.target.dataset.scenario;
                this.startScenario(scenarioId);
            });
        });

        // Control buttons
        document.getElementById('resetBtn').addEventListener('click', () => {
            this.resetSystem();
        });

        document.getElementById('panicBtn').addEventListener('click', () => {
            this.emergencyStop();
        });

        // Pillar click events
        document.querySelectorAll('.pillar-card').forEach(pillar => {
            pillar.addEventListener('click', (e) => {
                if (!this.isRunning) {
                    const pillarId = pillar.id;
                    this.showPillarDetails(pillarId);
                }
            });
        });
    }

    setupPillarDetails() {
        this.pillarDetails = {
            conscience: {
                title: "AI ETHICS CONSCIENCE",
                description: "The moral compass that ensures all AI decisions are fair, transparent, and accountable. It acts as the system's ethical governor, preventing harmful outcomes before they occur.",
                functions: [
                    "🚫 Continuous bias detection in AI models",
                    "📊 Automated fairness and discrimination audits", 
                    "🔍 Explainable AI (XAI) decision reporting",
                    "🛡️ Privacy preservation monitoring",
                    "⚖️ Ethical impact assessments for new features",
                    "📝 Algorithmic transparency documentation"
                ],
                technologies: [
                    "Bias Detection (Fairlearn, IBM AIF360)",
                    "Differential Privacy Systems",
                    "Model Explainability (SHAP, LIME)",
                    "Algorithmic Impact Assessment Framework",
                    "Ethical Decision Trees",
                    "Transparency Reporting Engine"
                ],
                example: "When the hiring algorithm showed 8.3% geographic bias, the Conscience pillar detected it, explained why it was problematic, and vetoed deployment until fixed."
            },
            sentinel: {
                title: "CYBERSECURITY SENTINEL",
                description: "The proactive defense system that anticipates, detects, and neutralizes threats in real-time using AI-driven behavioral analysis and zero-trust principles.",
                functions: [
                    "🔎 AI-driven threat hunting and prediction",
                    "🛡️ Zero-trust architecture enforcement", 
                    "⚡ Automated incident response and containment",
                    "📈 Behavioral anomaly detection",
                    "🔮 Vulnerability prediction and automated patching",
                    "🌐 Network traffic pattern analysis"
                ],
                technologies: [
                    "Machine Learning Threat Detection",
                    "Behavioral Analytics Engine",
                    "SOAR (Security Orchestration Automation)",
                    "Deception Technology Grid",
                    "Predictive Vulnerability Scoring",
                    "Real-time Threat Intelligence Feeds"
                ],
                example: "During the zero-day attack, Sentinel detected anomalous privilege escalation patterns, isolated affected systems, and initiated countermeasures within 2.3 seconds."
            },
            bridge: {
                title: "DIGITAL INCLUSION BRIDGE", 
                description: "Ensures technology serves everyone equally by systematically removing accessibility barriers and promoting universal design principles across all interfaces.",
                functions: [
                    "👁️ Accessibility compliance monitoring (WCAG 2.1/2.2)",
                    "🌍 Multi-language and cultural adaptation",
                    "📶 Low-bandwidth and offline functionality",
                    "🎯 Digital literacy and capability assessment",
                    "♿ Assistive technology integration validation",
                    "📱 Cross-device compatibility testing"
                ],
                technologies: [
                    "Automated Accessibility Scanner",
                    "Natural Language Processing for localization",
                    "User Experience Analytics Dashboard",
                    "Assistive Technology Integration API",
                    "Cultural Context Analyzer",
                    "Performance Optimization Engine"
                ],
                example: "When a security update threatened to break screen reader compatibility, Bridge detected the issue and worked with Sentinel to create an inclusive security solution."
            },
            steward: {
                title: "SUSTAINABILITY STEWARD",
                description: "Manages the environmental impact of digital operations by optimizing resource usage, reducing energy consumption, and promoting circular economy principles.",
                functions: [
                    "⚡ Energy consumption monitoring and optimization",
                    "🌱 Carbon footprint calculation and reporting",
                    "🔄 Resource allocation efficiency analysis",
                    "📊 Hardware lifecycle management",
                    "🌿 Green AI model training optimization", 
                    "💧 Water usage efficiency in data centers"
                ],
                technologies: [
                    "Carbon-Aware Computing Scheduler",
                    "Energy Efficiency Analytics",
                    "Hardware Lifecycle Tracker",
                    "Green AI Training Optimizer",
                    "Resource Usage Predictor",
                    "Sustainability Reporting Engine"
                ],
                example: "By scheduling heavy AI training during off-peak renewable energy hours, Steward reduced carbon emissions by 23% while maintaining performance."
            }
        };
    }

    createPillarDetailOverlay() {
        // Create overlay element
        this.overlay = document.createElement('div');
        this.overlay.className = 'pillar-detail-overlay';
        this.overlay.innerHTML = `
            <div class="pillar-detail-modal">
                <div class="modal-header">
                    <h2 id="detailTitle">Pillar Details</h2>
                    <button class="close-btn">&times;</button>
                </div>
                <div class="modal-content">
                    <div class="description-section">
                        <h3>Description</h3>
                        <p id="detailDescription"></p>
                    </div>
                    <div class="functions-section">
                        <h3>Core Functions</h3>
                        <ul id="detailFunctions"></ul>
                    </div>
                    <div class="tech-section">
                        <h3>Key Technologies</h3>
                        <ul id="detailTechnologies"></ul>
                    </div>
                    <div class="example-section">
                        <h3>Real Example</h3>
                        <p id="detailExample"></p>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(this.overlay);

        // Close button event
        this.overlay.querySelector('.close-btn').addEventListener('click', () => {
            this.hidePillarDetails();
        });

        // Close on overlay click
        this.overlay.addEventListener('click', (e) => {
            if (e.target === this.overlay) {
                this.hidePillarDetails();
            }
        });
    }

    showPillarDetails(pillarId) {
        const details = this.pillarDetails[pillarId];
        if (!details) return;

        this.activePillarDetail = pillarId;

        // Update modal content
        document.getElementById('detailTitle').textContent = details.title;
        document.getElementById('detailDescription').textContent = details.description;
        document.getElementById('detailExample').textContent = details.example;

        // Update functions list
        const functionsList = document.getElementById('detailFunctions');
        functionsList.innerHTML = '';
        details.functions.forEach(func => {
            const li = document.createElement('li');
            li.textContent = func;
            functionsList.appendChild(li);
        });

        // Update technologies list
        const techList = document.getElementById('detailTechnologies');
        techList.innerHTML = '';
        details.technologies.forEach(tech => {
            const li = document.createElement('li');
            li.textContent = tech;
            techList.appendChild(li);
        });

        // Show overlay
        this.overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    hidePillarDetails() {
        this.overlay.classList.remove('active');
        document.body.style.overflow = 'auto';
        this.activePillarDetail = null;
    }

    startScenario(scenarioId) {
        if (this.isRunning) return;

        this.isRunning = true;
        this.currentScenario = scenarioId;
        
        // Hide any open pillar details during scenario
        this.hidePillarDetails();
        
        // Reset UI
        this.resetPillars();
        this.clearConsole();
        
        this.addLogEntry('system', `Starting scenario: ${this.getScenarioName(scenarioId)}`);
        this.addLogEntry('system', 'Initializing council protocol...');

        // Disable buttons during execution
        document.querySelectorAll('.scenario-btn, .control-btn').forEach(btn => {
            btn.disabled = true;
        });

        // Make pillars unclickable during scenario
        document.querySelectorAll('.pillar-card').forEach(pillar => {
            pillar.style.pointerEvents = 'none';
        });

        // Start the scenario via socket
        this.socket.emit('start-scenario', scenarioId);
    }

    handlePillarResponse(data) {
        const pillar = data.pillar;
        const message = data.message;
        
        // Activate the pillar visually
        this.activatePillar(pillar);
        
        // Add message to pillar's data stream
        this.addPillarMessage(pillar, message);
        
        // Add to main console
        this.addLogEntry(pillar, message);

        // Special handling for orchestrator (final decision)
        if (pillar === 'orchestrator') {
            this.showFinalDecision(message);
            this.isRunning = false;
            
            // Re-enable buttons and pillar clicks
            setTimeout(() => {
                document.querySelectorAll('.scenario-btn, .control-btn').forEach(btn => {
                    btn.disabled = false;
                });
                document.querySelectorAll('.pillar-card').forEach(pillar => {
                    pillar.style.pointerEvents = 'auto';
                });
            }, 2000);
        }
    }

    activatePillar(pillar) {
        const pillarCard = document.getElementById(pillar);
        const indicator = pillarCard.querySelector('.activity-indicator');
        
        // Add active class for visual feedback
        pillarCard.classList.add('active');
        indicator.classList.add('active');
        
        // Remove active state after delay
        setTimeout(() => {
            pillarCard.classList.remove('active');
        }, 2000);
    }

    addPillarMessage(pillar, message) {
        const pillarCard = document.getElementById(pillar);
        const dataStream = pillarCard.querySelector('.data-stream');
        const statusMessage = pillarCard.querySelector('.status-message');
        
        // Update status message
        statusMessage.textContent = message;
        
        // Add to data stream with timestamp
        const timestamp = new Date().toLocaleTimeString();
        const messageElement = document.createElement('div');
        messageElement.className = 'message';
        messageElement.innerHTML = `<strong>[${timestamp}]</strong> ${message}`;
        
        dataStream.appendChild(messageElement);
        dataStream.scrollTop = dataStream.scrollHeight;
    }

    addLogEntry(type, message) {
        const consoleOutput = document.getElementById('consoleOutput');
        const logEntry = document.createElement('div');
        logEntry.className = `log-entry ${type}`;
        
        const timestamp = new Date().toLocaleTimeString();
        logEntry.innerHTML = `<strong>[${timestamp}] ${type.toUpperCase()}:</strong> ${message}`;
        
        consoleOutput.appendChild(logEntry);
        consoleOutput.scrollTop = consoleOutput.scrollHeight;
    }

    showFinalDecision(message) {
        const decisionLight = document.querySelector('.decision-light');
        decisionLight.classList.add('active');
        
        this.addLogEntry('system', '=== COUNCIL PROTOCOL COMPLETE ===');
        this.addLogEntry('orchestrator', `FINAL DECISION: ${message}`);
        
        // Flash the orchestrator console
        const consoleElem = document.querySelector('.orchestrator-console');
        consoleElem.style.animation = 'pulse 1s 3';
        setTimeout(() => {
            consoleElem.style.animation = '';
        }, 3000);
    }

    resetSystem() {
        this.isRunning = false;
        this.currentScenario = null;
        
        this.resetPillars();
        this.clearConsole();
        
        document.querySelector('.decision-light').classList.remove('active');
        
        // Re-enable pillar clicks
        document.querySelectorAll('.pillar-card').forEach(pillar => {
            pillar.style.pointerEvents = 'auto';
        });
        
        this.addLogEntry('system', 'System reset completed');
        this.addLogEntry('system', 'All pillars returned to standby mode');
    }

    emergencyStop() {
        this.isRunning = false;
        this.socket.disconnect();
        
        // Visual emergency state
        document.body.style.animation = 'emergencyFlash 0.5s 6';
        document.querySelectorAll('.pillar-card').forEach(card => {
            card.style.borderColor = '#ff0000';
            card.style.animation = 'shake 0.5s 3';
        });
        
        this.addLogEntry('system', '!!! EMERGENCY STOP ACTIVATED !!!');
        this.addLogEntry('system', 'All systems halted. Manual override engaged.');
        
        setTimeout(() => {
            document.body.style.animation = '';
            this.socket.connect();
            
            // Re-enable pillar clicks after emergency
            document.querySelectorAll('.pillar-card').forEach(pillar => {
                pillar.style.pointerEvents = 'auto';
            });
        }, 3000);
    }

    resetPillars() {
        document.querySelectorAll('.pillar-card').forEach(card => {
            card.classList.remove('active');
            const indicator = card.querySelector('.activity-indicator');
            indicator.classList.remove('active');
            
            const statusMessage = card.querySelector('.status-message');
            const dataStream = card.querySelector('.data-stream');
            
            // Reset to default messages based on pillar
            const pillarId = card.id;
            const defaultMessages = {
                conscience: 'Awaiting ethical analysis...',
                sentinel: 'Security systems nominal...',
                bridge: 'Inclusion metrics stable...',
                steward: 'Resource efficiency optimal...'
            };
            
            statusMessage.textContent = defaultMessages[pillarId] || 'System ready...';
            dataStream.innerHTML = '';
        });
    }

    clearConsole() {
        const consoleOutput = document.getElementById('consoleOutput');
        consoleOutput.innerHTML = `
            <div class="log-entry system">System initialized. AEGIS Ouroboros Framework ready.</div>
            <div class="log-entry system">All pillars reporting operational status.</div>
            <div class="log-entry system">Awaiting scenario initiation...</div>
        `;
    }

    getScenarioName(scenarioId) {
        const names = {
            'hiring-bias': 'AI Hiring Algorithm Bias Detection',
            'security-breach': 'Zero-Day Exploit Response'
        };
        return names[scenarioId] || scenarioId;
    }

    startLiveDataUpdates() {
        // Simulate live data changes
        setInterval(() => {
            if (!this.isRunning) {
                this.updateLiveData();
            }
        }, 3000);
    }

    updateLiveData() {
        const dataItems = document.querySelectorAll('.live-data');
        dataItems.forEach(item => {
            // Add slight random fluctuations to make it feel alive
            if (Math.random() > 0.7) {
                const currentText = item.textContent;
                if (currentText.includes('%')) {
                    const value = parseFloat(currentText);
                    const change = (Math.random() - 0.5) * 0.2;
                    item.textContent = (value + change).toFixed(1) + '%';
                } else if (currentText === 'LOW' && Math.random() > 0.9) {
                    item.textContent = 'MEDIUM';
                    setTimeout(() => {
                        item.textContent = 'LOW';
                    }, 1000);
                }
            }
        });
    }
}

// Add emergency animation to CSS
const emergencyStyle = document.createElement('style');
emergencyStyle.textContent = `
    @keyframes emergencyFlash {
        0%, 100% { background-color: normal; }
        50% { background-color: rgba(255, 0, 0, 0.1); }
    }
    
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-5px); }
        75% { transform: translateX(5px); }
    }

    @keyframes pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.7; }
    }

    /* Pillar Detail Overlay Styles */
    .pillar-detail-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.9);
        display: none;
        justify-content: center;
        align-items: center;
        z-index: 1000;
        backdrop-filter: blur(10px);
    }

    .pillar-detail-overlay.active {
        display: flex;
    }

    .pillar-detail-modal {
        background: linear-gradient(135deg, #0c0c0c 0%, #1a1a2e 100%);
        border: 2px solid #00ff41;
        border-radius: 15px;
        width: 90%;
        max-width: 800px;
        max-height: 90vh;
        overflow-y: auto;
        color: #00ff41;
        box-shadow: 0 0 30px #00ff41;
    }

    .modal-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 20px;
        border-bottom: 1px solid #00ff41;
        background: rgba(0, 255, 65, 0.1);
    }

    .modal-header h2 {
        margin: 0;
        font-size: 1.5em;
        text-shadow: 0 0 10px #00ff41;
    }

    .close-btn {
        background: none;
        border: 1px solid #00ff41;
        color: #00ff41;
        font-size: 1.5em;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.3s ease;
    }

    .close-btn:hover {
        background: #00ff41;
        color: #000;
        box-shadow: 0 0 15px #00ff41;
    }

    .modal-content {
        padding: 20px;
    }

    .modal-content h3 {
        color: #00ff41;
        margin: 20px 0 10px 0;
        border-bottom: 1px solid rgba(0, 255, 65, 0.3);
        padding-bottom: 5px;
    }

    .modal-content p {
        line-height: 1.6;
        margin-bottom: 15px;
        color: #88ff99;
    }

    .modal-content ul {
        list-style: none;
        padding: 0;
    }

    .modal-content li {
        padding: 8px 0;
        border-bottom: 1px solid rgba(0, 255, 65, 0.1);
        color: #88ff99;
    }

    .modal-content li:before {
        content: "▸ ";
        color: #00ff41;
    }

    .example-section {
        background: rgba(0, 255, 65, 0.05);
        padding: 15px;
        border-radius: 8px;
        border-left: 4px solid #00ff41;
    }
`;
document.head.appendChild(emergencyStyle);

// Initialize the prototype when page loads
document.addEventListener('DOMContentLoaded', () => {
    new AegisPrototype();
});