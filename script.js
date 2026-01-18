// TOOL CONFIGURATION - UPDATE WITH YOUR TOOL IMAGES
const toolConfig = {
  'Catheter': { icon: '🧬', image: 'assets/catheter.png', color: '#4488ff' },
  'Balloon': { icon: '🎈', image: 'assets/balloon.png', color: '#ffaa00' },
  'Stent': { icon: '⊕', image: 'assets/stent.png', color: '#00cc88' },
  'Scalpel': { icon: '🔪', image: 'assets/scalpel.png', color: '#ff4444' },
  'Retractor': { icon: '↔', image: 'assets/retractor.png', color: '#8844ff' },
  'Clamp': { icon: '⊡', image: 'assets/clamp.png', color: '#cc00cc' },
  'Suture': { icon: '○', image: 'assets/suture.png', color: '#ffff00' }
};

// STATE MANAGEMENT
const state = {
  currentCondition: null,
  activeTool: null,
  timerRunning: false,
  timeRemaining: 0,
  toolsUsed: [],
  stepsCompleted: [],
  gameActive: false,
  toolStartX: 0,
  toolStartY: 0
};

// CONDITION CONFIGURATION
const conditions = {
  healthy: {
    image: 'assets/healthy-heart.gif',
    tools: [],
    timeLimit: 180,
    steps: ['view'],
    ecgColor: '#00ff00'
  },
  partial: {
    image: 'assets/partial-bloackage-heart.png',
    tools: ['Catheter', 'Balloon', 'Stent'],
    timeLimit: 180,
    steps: ['Catheter', 'Balloon', 'Stent'],
    ecgColor: '#ffa500',
    requiredSteps: ['Catheter', 'Balloon', 'Stent']
  },
  severe: {
    image: 'assets/heart-severe.svg',
    tools: ['Scalpel', 'Retractor', 'Clamp', 'Suture'],
    timeLimit: 240,
    steps: ['Clamp', 'Retractor', 'Suture'],
    ecgColor: '#ff0000',
    requiredSteps: ['Clamp', 'Retractor', 'Suture']
  }
};

// DOM ELEMENTS
const heartImage = document.getElementById('heart-image');
const ecgPanel = document.getElementById('ecg-panel');
const ecgGraph = document.getElementById('ecg-graph');
const alertBanner = document.getElementById('alert-banner');
const alertContent = document.getElementById('alert-content');
const timerDisplay = document.getElementById('timer-display');
const timerText = document.getElementById('timer');
const toolInventory = document.getElementById('tool-inventory');
const toolPanel = document.getElementById('tool-panel');
const conditionPanel = document.getElementById('condition-panel');
const activeToolCursor = document.getElementById('active-tool');
const certificateModal = document.getElementById('certificate-modal');
const certDate = document.getElementById('cert-date');
const statusText = document.getElementById('status-text');
const resetBtn = document.getElementById('reset-btn');
const heartContainer = document.getElementById('heart-container');

// PHASE 1: SET CONDITION
function setCondition(condition) {
  state.currentCondition = condition;
  state.gameActive = true;
  state.stepsCompleted = [];
  state.toolsUsed = [];
  
  const config = conditions[condition];
  
  // Update heart image
    if (condition === 'partial') {
      heartImage.src = 'assets/partial-bloackage-heart.png';
      document.getElementById('plaque-overlay').style.display = 'block';
    } else {
      heartImage.src = config.image;
      document.getElementById('plaque-overlay').style.display = 'none';
    }
  
  // Show ECG panel
  ecgPanel.classList.remove('hidden');
  updateECGDisplay(config.ecgColor);
  
  // Update tool inventory
  updateToolInventory(config.tools);
  
  // Reset timer
  state.timeRemaining = config.timeLimit;
  updateTimerDisplay();
  
  // Activate condition button
  document.querySelectorAll('.condition-btn').forEach(btn => {
    btn.classList.remove('active');
  });
  event.target.classList.add('active');
  
  // Show reset button
  resetBtn.classList.remove('hidden');
  
  // Update status
  statusText.textContent = `${condition.toUpperCase()} - Use tools correctly to complete the procedure`;
  
  // Start timer on first tool interaction
  console.log(`Condition set to: ${condition}`);
}

// PHASE 4: UPDATE TOOL INVENTORY
function updateToolInventory(tools) {
  toolInventory.innerHTML = '';
  
  if (tools.length === 0) {
    toolInventory.innerHTML = '<p style="font-size: 12px; color: #666;">Observation Mode</p>';
    return;
  }
  
  tools.forEach(tool => {
    const toolBtn = document.createElement('button');
    toolBtn.className = 'tool';
    const toolInfo = toolConfig[tool] || {};
    if (toolInfo.image) {
      toolBtn.innerHTML = `<img src="${toolInfo.image}" alt="${tool}" style="width:28px; height:28px; vertical-align:middle; margin-right:8px; object-fit:contain;"> <span>${tool}</span>`;
    } else {
      toolBtn.textContent = tool;
    }
    toolBtn.onclick = (e) => {
      e.stopPropagation();
      activateTool(tool, toolBtn);
    };
    toolInventory.appendChild(toolBtn);
  });
}

// PHASE 5: ACTIVATE TOOL & DRAG LOGIC
function activateTool(toolName, toolElement) {
  // Deactivate previous tool
  if (state.activeTool) {
    document.querySelectorAll('.tool').forEach(t => t.classList.remove('active'));
  }
  
  state.activeTool = toolName;
  toolElement.classList.add('active');
  
  // Create visual feedback with tool image or icon
  const toolInfo = toolConfig[toolName];
  activeToolCursor.innerHTML = `<img src="${toolInfo.image}" alt="${toolName}" style="width:100%; height:100%; object-fit:contain;" onerror="this.parentElement.textContent='${toolInfo.icon}'">`;
  activeToolCursor.style.backgroundColor = toolInfo.color;
  activeToolCursor.classList.remove('hidden');
  
  // Start timer on first tool activation
  if (!state.timerRunning) {
    startTimer();
  }
  
  // Track tool position
  document.addEventListener('mousemove', followMouse);
}

function followMouse(e) {
  if (!state.activeTool) return;
  
  const x = e.clientX - 25;
  const y = e.clientY - 25;
  
  activeToolCursor.style.left = x + 'px';
  activeToolCursor.style.top = y + 'px';
}

// Draw incisions or marks on the heart when tools are used
function drawToolEffect(toolName, x, y) {
  const heartMarks = document.getElementById('heart-marks');
  
  if (toolName === 'Scalpel') {
    // Draw an incision line
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', x - 20);
    line.setAttribute('y1', y);
    line.setAttribute('x2', x + 20);
    line.setAttribute('y2', y);
    line.setAttribute('stroke', '#ff4444');
    line.setAttribute('stroke-width', '3');
    line.setAttribute('stroke-linecap', 'round');
    heartMarks.appendChild(line);
  } else if (toolName === 'Catheter') {
    // Draw a thin insertion line
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', x);
    line.setAttribute('y1', y - 25);
    line.setAttribute('x2', x);
    line.setAttribute('y2', y + 25);
    line.setAttribute('stroke', '#4488ff');
    line.setAttribute('stroke-width', '2');
    line.setAttribute('stroke-dasharray', '5,5');
    heartMarks.appendChild(line);
  } else if (toolName === 'Balloon') {
    // Draw an expansion circle
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', x);
    circle.setAttribute('cy', y);
    circle.setAttribute('r', '15');
    circle.setAttribute('stroke', '#ffaa00');
    circle.setAttribute('stroke-width', '2');
    circle.setAttribute('fill', 'none');
    heartMarks.appendChild(circle);
  }
}

// PHASE 6: ZONE COLLISION DETECTION
document.addEventListener('mouseup', (e) => {
  if (!state.activeTool) return;
  
  const toolElement = activeToolCursor;
  const rect = toolElement.getBoundingClientRect();
  const x = e.clientX;
  const y = e.clientY;
  
  // Check collision with zones
  const elementBelow = document.elementFromPoint(x, y);
  
  // Plaque removal logic for partial blockage
  const plaque = document.getElementById('plaque-overlay');
  if (state.currentCondition === 'partial' && plaque.style.display === 'block') {
    const plaqueRect = plaque.getBoundingClientRect();
    if (
      x >= plaqueRect.left && x <= plaqueRect.right &&
      y >= plaqueRect.top && y <= plaqueRect.bottom &&
      (state.activeTool === 'Balloon' || state.activeTool === 'Stent')
    ) {
      plaque.style.display = 'none';
      showAlert('Plaque removed!', 1200);
      // Optionally, mark step as completed
      handleSafeZoneInteraction(state.activeTool);
    } else if (elementBelow && elementBelow.classList.contains('safe-zone')) {
      // Draw the tool effect on the heart
      const heartRect = heartContainer.getBoundingClientRect();
      const relX = x - heartRect.left;
      const relY = y - heartRect.top;
      drawToolEffect(state.activeTool, relX, relY);
      handleSafeZoneInteraction(state.activeTool);
    }
  } else if (elementBelow && elementBelow.classList.contains('danger-zone')) {
    showAlert('ALERT: DANGER ZONE\n\nTool placement caused damage!', 2500);
  } else if (elementBelow === heartImage || heartContainer.contains(elementBelow)) {
    // Tool placed on heart but not in a specific zone
    console.log('Tool placed on heart:', state.activeTool);
  }
  
  // Deactivate tool after use
  state.activeTool = null;
  activeToolCursor.classList.add('hidden');
  document.querySelectorAll('.tool').forEach(t => t.classList.remove('active'));
  document.removeEventListener('mousemove', followMouse);
});

// PHASE 9: SURGERY PROGRESSION LOGIC
function handleSafeZoneInteraction(tool) {
  const config = conditions[state.currentCondition];
  
  if (!config.requiredSteps) return;
  
  let nextStep = null;
  
  if (state.currentCondition === 'partial') {
    if (tool === 'Catheter' && !state.stepsCompleted.includes('catheter')) {
      nextStep = 'catheter';
    } else if (tool === 'Balloon' && state.stepsCompleted.includes('catheter') && !state.stepsCompleted.includes('balloon')) {
      nextStep = 'balloon';
    } else if (tool === 'Stent' && state.stepsCompleted.includes('balloon') && !state.stepsCompleted.includes('stent')) {
      nextStep = 'stent';
    }
  } else if (state.currentCondition === 'severe') {
    if (tool === 'Clamp' && !state.stepsCompleted.includes('clamp')) {
      nextStep = 'clamp';
    } else if (tool === 'Retractor' && state.stepsCompleted.includes('clamp') && !state.stepsCompleted.includes('access')) {
      nextStep = 'access';
    } else if (tool === 'Suture' && state.stepsCompleted.includes('access') && !state.stepsCompleted.includes('repair')) {
      nextStep = 'repair';
    }
  }
  
  if (nextStep) {
    state.stepsCompleted.push(nextStep);
    console.log(`Step completed: ${nextStep}`);
    showAlert(`✓ ${nextStep.toUpperCase()} SUCCESSFUL`, 1500);
    
    // Check if surgery complete
    if (state.stepsCompleted.length === config.requiredSteps.length) {
      completeSurgery();
    }
  } else if (tool) {
    showAlert('ALERT: WRONG STEP ORDER\n\nFollow the procedure sequence', 2000);
  }
}

// PHASE 10: SUCCESS & CERTIFICATE
function completeSurgery() {
  state.gameActive = false;
  state.timerRunning = false;
  
  stopTimer();
  
  // Show certificate
  const now = new Date();
  certDate.textContent = now.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  
  setTimeout(() => {
    certificateModal.classList.remove('hidden');
  }, 1000);
  
  statusText.textContent = 'SURGERY COMPLETE - Procedure successful!';
}

// PHASE 7: ALERT SYSTEM
function showAlert(message, duration = 2500) {
  alertContent.textContent = message;
  alertBanner.classList.remove('hidden');
  
  setTimeout(() => {
    alertBanner.classList.add('hidden');
  }, duration);
}

// PHASE 8: TIMER SYSTEM
function startTimer() {
  if (state.timerRunning) return;
  
  state.timerRunning = true;
  
  const timerInterval = setInterval(() => {
    state.timeRemaining--;
    updateTimerDisplay();
    
    if (state.timeRemaining <= 0) {
      clearInterval(timerInterval);
      handleTimerExpired();
    }
  }, 1000);
}

function stopTimer() {
  state.timerRunning = false;
}

function updateTimerDisplay() {
  const minutes = Math.floor(state.timeRemaining / 60);
  const seconds = state.timeRemaining % 60;
  timerText.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  
  // Color coding
  if (state.timeRemaining <= 30) {
    timerDisplay.classList.add('danger');
    timerDisplay.classList.remove('warning');
  } else if (state.timeRemaining <= 60) {
    timerDisplay.classList.add('warning');
    timerDisplay.classList.remove('danger');
  } else {
    timerDisplay.classList.remove('warning', 'danger');
  }
}

function handleTimerExpired() {
  state.gameActive = false;
  showAlert('ALERT! OVERTIME\n\nPATIENT IN SHOCK', 3000);
  statusText.textContent = 'GAME OVER - Time expired';
}

// PHASE 3: ECG DISPLAY
function updateECGDisplay(color) {
  // Clear previous path
  const prevPath = ecgGraph.querySelector('path');
  if (prevPath) prevPath.remove();
  
  // Generate wavy ECG line
  const ecgPath = generateECGWave(color);
  ecgGraph.appendChild(ecgPath);
}

function generateECGWave(color) {
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  let pathData = 'M 0 75';
  
  for (let i = 0; i < 300; i += 10) {
    const y = 75 - Math.sin(i * 0.05) * 15 - Math.cos(i * 0.1) * 10;
    pathData += ` L ${i} ${y}`;
  }
  
  path.setAttribute('d', pathData);
  path.setAttribute('stroke', color);
  path.setAttribute('stroke-width', '2');
  path.setAttribute('fill', 'none');
  
  return path;
}

// PHASE 11: RESET SYSTEM
function resetSimulation() {
  // Reset state
  state.currentCondition = null;
  state.activeTool = null;
  state.timerRunning = false;
  state.timeRemaining = 0;
  state.toolsUsed = [];
  state.stepsCompleted = [];
  state.gameActive = false;
  
  // Reset UI
  heartImage.src = 'assets/heart-healthy.svg';
  ecgPanel.classList.add('hidden');
  toolInventory.innerHTML = '';
  alertBanner.classList.add('hidden');
  certificateModal.classList.add('hidden');
  activeToolCursor.classList.add('hidden');
  resetBtn.classList.add('hidden');
  
  document.querySelectorAll('.condition-btn').forEach(btn => {
    btn.classList.remove('active');
  });
  
  document.querySelectorAll('.tool').forEach(t => t.classList.remove('active'));
  
  timerDisplay.classList.remove('warning', 'danger');
  statusText.textContent = 'Select a condition to begin';
  
  console.log('Simulation reset');
}

// Initialize
console.log('Heart Simulation loaded');

