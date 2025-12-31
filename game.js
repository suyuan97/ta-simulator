// Game State
let gameState = {
  week: 1,
  playerName: "",
  stats: {
    taHours: 192,
    studentLearning: 50,
    energy: 50,
  },
  history: [],
  usedEvents: [],
  items: [],
  itemEventsUsed: 0, // Track how many item-granting events have occurred
  itemPositions: {}, // Store positions for each item to keep them stable
};

let events = [];
let currentAction = null;
let currentEvents = [];
let eventChoicesMade = [];

// Item definitions
const items = {
  chocolate_donut: {
    id: "chocolate_donut",
    name: "Chocolate Donut",
    emoji: "🍩",
    description: "A chocolate donut - smelling it makes you feel better",
    type: "food",
    source: "student",
  },
  thank_you_card: {
    id: "thank_you_card",
    name: "Thank You Card",
    emoji: "💌",
    description: "A handwritten thank you card - reminds you why you do this",
    type: "memorabilia",
    source: "student",
  },
  coffee: {
    id: "coffee",
    name: "Coffee",
    emoji: "☕",
    description: "A cup of coffee - the fuel of academia",
    type: "food",
    source: "student",
  },
  stress_ball: {
    id: "stress_ball",
    name: "Stress Ball",
    emoji: "🔴",
    description: "A stress ball - squeeze it when things get overwhelming",
    type: "tool",
    source: "friend",
  },
  energy_drink: {
    id: "energy_drink",
    name: "Energy Drink",
    emoji: "🥤",
    description: "An energy drink - temporary boost, questionable life choices",
    type: "food",
    source: "friend",
  },
  supervisor_praise: {
    id: "supervisor_praise",
    name: "Supervisor's Praise",
    emoji: "⭐",
    description:
      "Recognition from your supervisor - feels good but doesn't pay bills",
    type: "memorabilia",
    source: "supervisor",
  },
  student_drawing: {
    id: "student_drawing",
    name: "Student Drawing",
    emoji: "🎨",
    description: "A drawing from a student - adorable but adds to the clutter",
    type: "memorabilia",
    source: "student",
  },
  leftover_pizza: {
    id: "leftover_pizza",
    name: "Leftover Pizza",
    emoji: "🍕",
    description: "Leftover pizza from office hours - free food is free food",
    type: "food",
    source: "student",
  },
  family_photo: {
    id: "family_photo",
    name: "Family Photo",
    emoji: "📷",
    description: "A photo from family - reminder of life outside academia",
    type: "memorabilia",
    source: "family",
  },
  complaint_email: {
    id: "complaint_email",
    name: "Complaint Email",
    emoji: "📧",
    description: "A complaint email - printed out for... reasons",
    type: "memorabilia",
    source: "student",
  },
  broken_pen: {
    id: "broken_pen",
    name: "Broken Pen",
    emoji: "✏️",
    description: "A broken pen - symbolic of the semester",
    type: "tool",
    source: "self",
  },
  sticky_note: {
    id: "sticky_note",
    name: "Sticky Note",
    emoji: "📝",
    description: "A sticky note with 'You're doing great!' - from a colleague",
    type: "memorabilia",
    source: "colleague",
  },
};

// Actions definitions
const actions = [
  {
    id: "prepare",
    title: "Prepare & Clarify Materials",
    description: "Create clear study guides and clarify confusing concepts",
    effects: {
      studentLearning: 8,
      taHours: -10,
      energy: -5,
    },
  },
  {
    id: "grade",
    title: "Grade Thoroughly",
    description: "Provide detailed feedback on assignments",
    effects: {
      studentLearning: 10,
      taHours: -15,
      energy: -8,
    },
  },
  {
    id: "rest",
    title: "Rest & Recover",
    description: "Take time for yourself to prevent burnout",
    effects: {
      energy: 15,
      studentLearning: -2,
      taHours: -3,
    },
  },
];

// Load events from JSON
async function loadEvents() {
  try {
    const response = await fetch("events.json");
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    events = await response.json();
    console.log("Events loaded:", events.length);
    if (events.length === 0) {
      console.error("No events loaded from JSON!");
    }
  } catch (error) {
    console.error("Error loading events:", error);
    events = [];
  }
}

// Initialize game
async function initGame() {
  await loadEvents();

  // Verify events loaded
  if (events.length === 0) {
    console.error("WARNING: No events loaded! The game may not work properly.");
    console.error("Make sure you're running from a web server (not file://)");
    console.error("Try: python3 -m http.server 8000");
  }

  loadGameState();
  setupContractScreen();
  setupEventListeners();

  // Initialize items panel
  if (gameState.items && gameState.items.length > 0) {
    renderItemsPanel();
  }
}

// Setup contract screen
function setupContractScreen() {
  const contractScreen = document.getElementById("contractScreen");
  const gameScreen = document.getElementById("gameScreen");
  const signBtn = document.getElementById("signContractBtn");
  const nameInput = document.getElementById("playerNameInput");

  if (!contractScreen || !gameScreen || !signBtn || !nameInput) {
    console.error("Contract screen elements not found!", {
      contractScreen: !!contractScreen,
      gameScreen: !!gameScreen,
      signBtn: !!signBtn,
      nameInput: !!nameInput,
    });
    // Fallback: show game screen if contract elements don't exist
    if (gameScreen) {
      if (contractScreen) contractScreen.style.display = "none";
      gameScreen.style.display = "block";
      updateUI();
      renderActions();
    }
    return;
  }

  // Check if player already signed
  if (gameState.playerName && gameState.playerName.trim() !== "") {
    contractScreen.style.display = "none";
    gameScreen.style.display = "block";
    updateUI();
    renderActions();
    renderItemsPanel();
    return;
  }

  // Show contract screen
  contractScreen.style.display = "block";
  gameScreen.style.display = "none";

  console.log("Contract screen setup complete", {
    contractScreenVisible: contractScreen.style.display,
    gameScreenVisible: gameScreen.style.display,
    signBtnExists: !!signBtn,
    nameInputExists: !!nameInput,
  });

  // Handle contract signing
  signBtn.onclick = () => {
    console.log("Sign contract button clicked");
    const name = nameInput.value.trim();
    console.log("Name entered:", name);

    if (name.length < 1) {
      alert("Please enter your name to sign the contract.");
      return;
    }
    if (name.length > 30) {
      alert("Name must be 30 characters or less.");
      return;
    }

    console.log("Saving player name and transitioning to game");
    gameState.playerName = name;
    saveGameState();

    contractScreen.style.display = "none";
    gameScreen.style.display = "block";
    updateUI();
    renderActions();

    // Show items panel if there are items
    renderItemsPanel();

    console.log("Game screen should now be visible");
  };

  // Allow Enter key to sign
  nameInput.onkeypress = (e) => {
    if (e.key === "Enter") {
      signBtn.click();
    }
  };

  // Focus on input
  nameInput.focus();
}

// Load game state from localStorage
function loadGameState() {
  const saved = localStorage.getItem("taSimulatorState");
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      // Only load if game isn't complete
      if (parsed.week <= 15) {
        // Migrate old stat names to new ones if needed
        if (parsed.stats) {
          if (
            parsed.stats.time !== undefined &&
            parsed.stats.taHours === undefined
          ) {
            parsed.stats.taHours = parsed.stats.time;
            delete parsed.stats.time;
          }
          if (
            parsed.stats.learning !== undefined &&
            parsed.stats.studentLearning === undefined
          ) {
            parsed.stats.studentLearning = parsed.stats.learning;
            delete parsed.stats.learning;
          }
          // Remove old boundaries stat
          if (parsed.stats.boundaries !== undefined) {
            delete parsed.stats.boundaries;
          }
          // Ensure new stats exist with defaults
          if (parsed.stats.taHours === undefined) parsed.stats.taHours = 192;
          if (parsed.stats.studentLearning === undefined)
            parsed.stats.studentLearning = 50;
          if (parsed.stats.energy === undefined) parsed.stats.energy = 50;
        }
        // Ensure playerName exists
        if (!parsed.playerName) parsed.playerName = "";
        // Ensure items array exists
        if (!parsed.items) parsed.items = [];
        // Ensure itemEventsUsed exists
        if (parsed.itemEventsUsed === undefined) parsed.itemEventsUsed = 0;
        // Ensure itemPositions exists
        if (!parsed.itemPositions) parsed.itemPositions = {};
        gameState = parsed;
      }
    } catch (e) {
      console.error("Error loading saved state:", e);
    }
  }
}

// Save game state to localStorage
function saveGameState() {
  try {
    localStorage.setItem("taSimulatorState", JSON.stringify(gameState));
  } catch (e) {
    console.error("Error saving game state:", e);
  }
}

// Update UI with current stats
function updateUI() {
  document.getElementById("currentWeek").textContent = gameState.week;

  // Update stat values (numbers only)
  const stats = ["taHours", "studentLearning", "energy"];
  const statIds = {
    taHours: "statTaHours",
    studentLearning: "statStudentLearning",
    energy: "statEnergy",
  };

  stats.forEach((stat) => {
    const value = gameState.stats[stat];
    const statElement = document.getElementById(statIds[stat]);

    // Display the actual value
    statElement.textContent = value;

    // Color code low/negative TA hours
    if (stat === "taHours" && value <= 0) {
      statElement.className = "stat-value negative";
    } else if (stat === "taHours" && value < 50) {
      statElement.className = "stat-value negative";
    } else {
      statElement.className = "stat-value";
    }
  });

  // Update items panel (always call to check visibility)
  renderItemsPanel();
}

// Add item to collection
function addItem(itemId) {
  if (!items[itemId]) {
    console.error("Item not found:", itemId);
    return;
  }

  // Check if item already exists
  if (!gameState.items.includes(itemId)) {
    gameState.items.push(itemId);

    // Generate and store a stable position for this item
    if (!gameState.itemPositions[itemId]) {
      gameState.itemPositions[itemId] = generateStablePosition(
        itemId,
        gameState.items.length - 1
      );
    }

    saveGameState();
    renderItemsPanel();

    // Show notification
    showItemNotification(itemId);
  }
}

// Generate a stable position for an item based on its ID
function generateStablePosition(itemId, index) {
  // Use a simple hash of the item ID to create deterministic but varied positions
  let hash = 0;
  for (let i = 0; i < itemId.length; i++) {
    hash = (hash << 5) - hash + itemId.charCodeAt(i);
    hash = hash & hash; // Convert to 32-bit integer
  }

  // Use hash to determine left/right side and position
  const isLeftSide = Math.abs(hash) % 2 === 0;
  const hash1 = Math.abs(hash);
  const hash2 = Math.abs(hash * 7); // Different multiplier for different dimension

  let left, top;
  if (isLeftSide) {
    // Left side column: 2% to 15% of width
    left = 2 + (hash1 % 13); // Deterministic but varied
  } else {
    // Right side column: 85% to 98% of width
    left = 85 + (hash1 % 13);
  }

  // Vertical position: 10% to 90% of height
  top = 10 + (hash2 % 80);

  // Animation properties
  const delay = (hash1 % 20) * 0.1; // 0 to 2 seconds
  const duration = 3 + (hash2 % 3); // 3 to 5 seconds

  return { left, top, delay, duration };
}

// Show item notification
function showItemNotification(itemId) {
  const item = items[itemId];
  const notification = document.createElement("div");
  notification.className = "item-notification";
  notification.innerHTML = `
    <span class="item-notification-emoji">${item.emoji}</span>
    <span class="item-notification-text">You received: ${item.name}!</span>
  `;
  document.body.appendChild(notification);

  // Animate in
  setTimeout(() => {
    notification.classList.add("show");
  }, 10);

  // Remove after animation
  setTimeout(() => {
    notification.classList.remove("show");
    setTimeout(() => {
      document.body.removeChild(notification);
    }, 300);
  }, 3000);
}

// Render floating item decorations
function renderItemsPanel() {
  const floatingItems = document.getElementById("floatingItems");
  const gameScreen = document.getElementById("gameScreen");
  const endScreen = document.getElementById("endScreen");

  if (!floatingItems) {
    console.error("Floating items container not found!");
    return;
  }

  // Check if game screen or end screen is visible
  const isGameScreenVisible = gameScreen && gameScreen.style.display !== "none";
  const isEndScreenVisible = endScreen && endScreen.style.display !== "none";

  // Show floating items if game screen or end screen is visible
  if (!isGameScreenVisible && !isEndScreenVisible) {
    floatingItems.innerHTML = "";
    return;
  }

  // Clear existing items
  floatingItems.innerHTML = "";

  // Render each item as a floating decoration
  gameState.items.forEach((itemId, index) => {
    const item = items[itemId];
    if (!item) return;

    const itemElement = document.createElement("div");
    itemElement.className = "floating-item";
    itemElement.innerHTML = `<span class="floating-emoji">${item.emoji}</span>`;
    itemElement.dataset.itemId = itemId;

    // Get or generate stable position for this item
    if (!gameState.itemPositions[itemId]) {
      gameState.itemPositions[itemId] = generateStablePosition(itemId, index);
      saveGameState();
    }

    const position = gameState.itemPositions[itemId];

    itemElement.style.left = `${position.left}%`;
    itemElement.style.top = `${position.top}%`;
    itemElement.style.animationDelay = `${position.delay}s`;
    itemElement.style.animationDuration = `${position.duration}s`;

    // Add hover and click tooltip
    itemElement.addEventListener("mouseenter", (e) => {
      e.stopPropagation();
      showItemTooltip(e.target, item);
    });
    itemElement.addEventListener("mouseleave", () => {
      hideItemTooltip();
    });
    itemElement.addEventListener("click", (e) => {
      e.stopPropagation();
      showItemTooltip(e.target, item);
    });

    floatingItems.appendChild(itemElement);
  });
}

// Show item tooltip
function showItemTooltip(element, item) {
  const tooltip = document.getElementById("itemTooltip");
  if (!tooltip) {
    console.error("Tooltip element not found!");
    return;
  }

  tooltip.textContent = item.description;
  tooltip.style.display = "block";

  // Position tooltip - wait for display to calculate size
  setTimeout(() => {
    const rect = element.getBoundingClientRect();
    const tooltipRect = tooltip.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    let left = rect.left + rect.width / 2 - tooltipRect.width / 2;
    let top = rect.top - tooltipRect.height - 10;

    // Keep tooltip within viewport horizontally
    if (left < 10) left = 10;
    if (left + tooltipRect.width > viewportWidth - 10) {
      left = viewportWidth - tooltipRect.width - 10;
    }

    // Keep tooltip within viewport vertically (show below if not enough space above)
    if (top < 10) {
      top = rect.bottom + 10;
    }
    if (top + tooltipRect.height > viewportHeight - 10) {
      top = viewportHeight - tooltipRect.height - 10;
    }

    tooltip.style.left = `${left}px`;
    tooltip.style.top = `${top}px`;
  }, 10);
}

// Hide item tooltip
function hideItemTooltip() {
  const tooltip = document.getElementById("itemTooltip");
  if (tooltip) {
    tooltip.style.display = "none";
  }
}

// Render action buttons
function renderActions() {
  const actionsGrid = document.getElementById("actionsGrid");
  actionsGrid.innerHTML = "";

  actions.forEach((action) => {
    const btn = document.createElement("button");
    btn.className = "action-btn";
    btn.innerHTML = `
            <div class="action-title">${action.title}</div>
            <div class="action-description">${action.description}</div>
        `;
    btn.onclick = () => selectAction(action);
    actionsGrid.appendChild(btn);
  });
}

// Format effects for display
function formatEffects(effects) {
  const parts = [];
  Object.keys(effects).forEach((stat) => {
    const value = effects[stat];
    const sign = value > 0 ? "+" : "";
    const color = value > 0 ? "positive" : "negative";
    parts.push(
      `<span class="stat-change ${color}">${sign}${value} ${stat}</span>`
    );
  });
  return parts.join(" | ");
}

// Select an action
function selectAction(action) {
  currentAction = action;

  // Apply action effects
  applyEffects(action.effects);

  // Hide action section, show event section
  document.getElementById("actionSection").style.display = "none";

  // Trigger events
  triggerEvents();
}

// Apply stat effects
function applyEffects(effects) {
  Object.keys(effects).forEach((stat) => {
    const newValue = gameState.stats[stat] + effects[stat];
    // TA hours can go to 0 (and below), others are clamped to 0-100
    if (stat === "taHours") {
      gameState.stats[stat] = Math.max(0, newValue); // Can't go below 0
    } else {
      gameState.stats[stat] = Math.max(0, Math.min(100, newValue));
    }
  });
  updateUI();
}

// Trigger random events
function triggerEvents() {
  console.log("triggerEvents called, events array length:", events.length);

  if (events.length === 0) {
    console.error("No events loaded! Cannot trigger events.");
    // Still show summary even if no events
    showSummary();
    return;
  }

  const numEvents = Math.random() < 0.7 ? 1 : 2; // 70% chance of 1 event, 30% of 2
  currentEvents = [];

  // Get available events (not used recently)
  let availableEvents = events.filter(
    (e) => !gameState.usedEvents.includes(e.id)
  );

  // Limit item-granting events to 2-3 per game
  const maxItemEvents = 3;
  if (gameState.itemEventsUsed >= maxItemEvents) {
    // Filter out auto-grant events if we've already had enough
    availableEvents = availableEvents.filter((e) => !e.autoGrant);
  }

  console.log(
    "Available events:",
    availableEvents.length,
    "Item events used:",
    gameState.itemEventsUsed
  );

  // If we've used too many, reset the used list and get all events again
  if (availableEvents.length < numEvents) {
    gameState.usedEvents = [];
    availableEvents = [...events]; // Get all events again
    // Still filter out item events if we've hit the limit
    if (gameState.itemEventsUsed >= maxItemEvents) {
      availableEvents = availableEvents.filter((e) => !e.autoGrant);
    }
    console.log("Reset used events, now available:", availableEvents.length);
  }

  // Select random events
  for (let i = 0; i < numEvents && availableEvents.length > 0; i++) {
    const randomIndex = Math.floor(Math.random() * availableEvents.length);
    const event = availableEvents[randomIndex];
    currentEvents.push(event);
    gameState.usedEvents.push(event.id);

    // Track if this is an item-granting event
    if (event.autoGrant && event.item) {
      gameState.itemEventsUsed++;
    }

    availableEvents.splice(randomIndex, 1);
  }

  console.log("Selected events:", currentEvents.length);
  renderEvents();
}

// Render events
function renderEvents() {
  const eventSection = document.getElementById("eventSection");
  const eventsContainer = document.getElementById("eventsContainer");
  const continueContainer = document.getElementById("eventContinueContainer");

  if (!eventSection || !eventsContainer) {
    console.error("Event section elements not found!");
    return;
  }

  eventsContainer.innerHTML = "";

  // Hide continue button initially
  if (continueContainer) {
    continueContainer.style.display = "none";
  }

  if (currentEvents.length === 0) {
    console.log("No events to render, showing summary");
    eventSection.style.display = "none";
    showSummary();
    return;
  }

  console.log("Rendering", currentEvents.length, "events");
  eventSection.style.display = "block";
  eventSection.style.visibility = "visible";
  eventChoicesMade = [];

  // Force a reflow to ensure display change takes effect
  void eventSection.offsetHeight;

  currentEvents.forEach((event, index) => {
    if (!event || !event.text) {
      console.error("Invalid event at index", index, event);
      return;
    }

    // Handle auto-grant events (no choices, just grants item)
    if (event.autoGrant && event.item) {
      const eventCard = document.createElement("div");
      eventCard.className = "event-card";
      eventCard.innerHTML = `
            <div class="event-text">${event.text}</div>
            <div class="event-auto-grant">Processing...</div>
        `;
      eventsContainer.appendChild(eventCard);

      // Auto-grant the item
      addItem(event.item);

      // Mark as resolved immediately
      eventChoicesMade[index] = { autoGrant: true };

      // Update the card to show item was received
      setTimeout(() => {
        const autoGrantDiv = eventCard.querySelector(".event-auto-grant");
        if (autoGrantDiv) {
          const item = items[event.item];
          if (item) {
            autoGrantDiv.innerHTML = `
              <span class="item-granted-emoji">${item.emoji}</span>
              <span class="item-granted-text">You received: ${item.name}!</span>
            `;
          } else {
            console.error("Item not found:", event.item);
            autoGrantDiv.innerHTML = `<span class="item-granted-text">You received an item!</span>`;
          }
        } else {
          console.error("Could not find .event-auto-grant element");
        }
        // Check if all events are resolved
        checkAllEventsResolved();
      }, 500);

      return;
    }

    // Regular events with choices
    if (!event.choices) {
      console.error("Event has no choices and is not auto-grant:", event);
      return;
    }

    const eventCard = document.createElement("div");
    eventCard.className = "event-card";
    eventCard.innerHTML = `
            <div class="event-text">${event.text}</div>
            <div class="event-choices" id="eventChoices${index}"></div>
        `;

    const choicesContainer = eventCard.querySelector(`#eventChoices${index}`);
    if (!choicesContainer) {
      console.error("Could not find choices container for event", index);
      return;
    }

    event.choices.forEach((choice, choiceIndex) => {
      if (!choice || !choice.text) {
        console.error("Invalid choice at index", choiceIndex, choice);
        return;
      }

      const choiceBtn = document.createElement("div");
      choiceBtn.className = "event-choice";
      choiceBtn.innerHTML = `<div>${choice.text}</div>`;
      choiceBtn.onclick = () => {
        if (!eventChoicesMade[index]) {
          makeEventChoice(index, choiceIndex);
        }
      };
      choicesContainer.appendChild(choiceBtn);
    });

    eventsContainer.appendChild(eventCard);
  });

  console.log("Events rendered successfully");
}

// Map old event stat names to new ones
function mapEventEffects(effects) {
  const mapping = {
    time: "taHours",
    learning: "studentLearning",
    boundaries: "energy", // Map boundaries to energy (closest equivalent)
  };

  const mappedEffects = {};
  Object.keys(effects).forEach((key) => {
    const newKey = mapping[key] || key;
    mappedEffects[newKey] = effects[key];
  });
  return mappedEffects;
}

// Make an event choice
function makeEventChoice(eventIndex, choiceIndex) {
  const event = currentEvents[eventIndex];
  const choice = event.choices[choiceIndex];

  eventChoicesMade[eventIndex] = choice;
  // Map old stat names to new ones for events
  const mappedEffects = mapEventEffects(choice.effects);
  applyEffects(mappedEffects);

  // Check if choice grants an item
  if (choice.item) {
    addItem(choice.item);
  }

  // Disable all choices for this event
  const choicesContainer = document.getElementById(`eventChoices${eventIndex}`);
  choicesContainer.querySelectorAll(".event-choice").forEach((btn) => {
    btn.style.opacity = "0.5";
    btn.style.cursor = "not-allowed";
    btn.onclick = null;
  });

  // Highlight selected choice (minimalist style)
  const selectedChoice = choicesContainer.children[choiceIndex];
  selectedChoice.style.fontWeight = "bold";
  selectedChoice.style.borderBottom = "2px solid #000";

  // Show feedback if available
  if (choice.feedback) {
    const feedbackDiv = document.createElement("div");
    feedbackDiv.className = "event-feedback";
    feedbackDiv.textContent = choice.feedback;
    choicesContainer.appendChild(feedbackDiv);
  }

  // Check if all events are resolved (including auto-grant events)
  if (
    eventChoicesMade.length === currentEvents.length &&
    eventChoicesMade.every((c) => c !== undefined)
  ) {
    // Show continue button instead of auto-advancing
    const continueContainer = document.getElementById("eventContinueContainer");
    if (continueContainer) {
      continueContainer.style.display = "block";
    }
  }
}

// Check if all events are resolved (called after auto-grant events)
function checkAllEventsResolved() {
  if (
    eventChoicesMade.length === currentEvents.length &&
    eventChoicesMade.every((c) => c !== undefined)
  ) {
    // Show continue button
    const continueContainer = document.getElementById("eventContinueContainer");
    if (continueContainer) {
      continueContainer.style.display = "block";
    }
  }
}

// Show weekly summary
function showSummary() {
  // Hide event section and continue button
  document.getElementById("eventSection").style.display = "none";
  const continueContainer = document.getElementById("eventContinueContainer");
  if (continueContainer) {
    continueContainer.style.display = "none";
  }

  document.getElementById("summarySection").style.display = "block";

  // Generate summary text
  const summaryText = generateSummary();
  document.getElementById("summaryContent").innerHTML = `<p>${summaryText}</p>`;

  // Generate perspective lines
  const perspectives = generatePerspectives();
  document.getElementById("studentView").textContent = perspectives.student;

  // Check for game end conditions
  const loseCondition = checkLoseConditions();
  if (gameState.week >= 15 || loseCondition) {
    // Hide the continue button if game is ending
    document.getElementById("nextWeekBtn").style.display = "none";
    setTimeout(() => {
      endGame();
    }, 3000);
  }
}

// Generate summary text
function generateSummary() {
  const week = gameState.week;
  const summaries = [
    `Week ${week} is complete. ${getActionSummary()} ${getEventSummary()}`,
    `Another week down. ${getActionSummary()} ${getEventSummary()} The semester continues.`,
    `Week ${week} wrapped up. ${getActionSummary()} ${getEventSummary()}`,
  ];
  return summaries[Math.floor(Math.random() * summaries.length)];
}

function getActionSummary() {
  if (!currentAction) return "";
  const summaries = {
    prepare:
      "You spent time clarifying materials and helping students understand key concepts.",
    grade:
      "You provided thorough feedback on assignments, helping students learn from their mistakes.",
    rest: "You took time to rest and recover, preventing burnout and maintaining your well-being.",
  };
  return summaries[currentAction.id] || "";
}

function getEventSummary() {
  if (currentEvents.length === 0) return "It was a relatively quiet week.";
  if (currentEvents.length === 1) {
    return "You handled an unexpected situation.";
  }
  return "You navigated multiple challenges this week.";
}

// Generate perspective lines
function generatePerspectives() {
  const energy = gameState.stats.energy;
  const studentLearning = gameState.stats.studentLearning;
  const taHours = gameState.stats.taHours;
  const playerName = gameState.playerName || "the TA";

  let studentView = "";

  // Generate gossipy, casual student feedback based on learning
  const gossipyMessages = [];

  if (studentLearning > 70) {
    gossipyMessages.push(
      `${playerName} is actually so helpful?? like they respond to emails so fast`,
      `ngl ${playerName} saved my grade this week`,
      `${playerName} gives the best feedback fr`,
      `why can't all TAs be like ${playerName}`
    );
  } else if (studentLearning < 40) {
    gossipyMessages.push(
      `${playerName} is MIA again...`,
      `the homework feedback is not helpful sigh`,
      `${playerName} never responds to my questions`,
      `does ${playerName} even care about us learning?`,
      `i'm so lost and ${playerName} is no help`
    );
  } else {
    gossipyMessages.push(
      `${playerName} is okay i guess`,
      `some weeks ${playerName} is helpful, other weeks not so much`,
      `idk ${playerName} is doing their job`,
      `${playerName} exists`,
      `the feedback from ${playerName} could be better but it's fine`
    );
  }

  // Randomly select one message
  studentView =
    gossipyMessages[Math.floor(Math.random() * gossipyMessages.length)];

  return { student: studentView };
}

// Check lose conditions
function checkLoseConditions() {
  if (gameState.stats.taHours <= 0) {
    return "outOfHours";
  }
  if (gameState.stats.energy <= 0) {
    return "burnout";
  }
  return false;
}

// Continue to next week
function nextWeek() {
  // Save current week's history before incrementing
  gameState.history.push({
    week: gameState.week,
    action: currentAction?.id,
    events: currentEvents.map((e) => e.id),
    stats: { ...gameState.stats },
  });

  gameState.week++;
  currentAction = null;
  currentEvents = [];
  eventChoicesMade = [];

  saveGameState();

  // Check if game should end
  if (gameState.week > 15 || checkLoseConditions()) {
    endGame();
  } else {
    document.getElementById("summarySection").style.display = "none";
    document.getElementById("actionSection").style.display = "block";
    document.getElementById("nextWeekBtn").style.display = "block";
    updateUI();
    renderActions();
  }
}

// End game
function endGame() {
  document.getElementById("gameScreen").style.display = "none";
  document.getElementById("endScreen").style.display = "block";

  // Keep floating items visible on end screen
  renderItemsPanel();

  const ending = generateEnding();
  const reviews = generateRateMyTAReviews();

  const endingHTML = `
        <div class="ending-text">${ending.text}</div>
        <div class="ratemyta-reviews">
            ${reviews}
        </div>
    `;
  document.getElementById("endingContent").innerHTML = endingHTML;
}

// Generate RateMyTA reviews
function generateRateMyTAReviews() {
  const playerName = gameState.playerName || "This TA";
  const studentLearning = gameState.stats.studentLearning;
  const energy = gameState.stats.energy;
  const taHours = gameState.stats.taHours;

  // Calculate overall rating (1-5 scale)
  let overallRating = 3.0;
  let tags = [];

  // Determine rating and tags based on stats
  if (studentLearning >= 70 && energy >= 50) {
    overallRating = 4.2 + (studentLearning - 70) / 100;
    tags = [
      "Helpful",
      "Caring",
      "Accessible outside class",
      "Amazing feedback",
    ];
  } else if (studentLearning >= 70 && energy < 50) {
    overallRating = 3.8 + (studentLearning - 70) / 150;
    tags = ["Helpful", "Caring", "Tough grader", "Accessible outside class"];
  } else if (studentLearning < 40) {
    overallRating = 2.0 + studentLearning / 100;
    tags = [
      "Tough grader",
      "Skip class? You won't pass",
      "Graded by few things",
    ];
  } else {
    overallRating = 3.0 + (studentLearning - 50) / 100;
    tags = ["Tough grader", "Accessible outside class"];
  }

  // Adjust for TA hours
  if (taHours < 50) {
    overallRating -= 0.3;
    tags.push("Unavailable");
  }
  if (taHours > 150) {
    overallRating += 0.2;
    if (!tags.includes("Accessible outside class")) {
      tags.push("Accessible outside class");
    }
  }

  // Clamp rating
  overallRating = Math.max(1.0, Math.min(5.0, overallRating));
  overallRating = Math.round(overallRating * 10) / 10;

  // Generate individual reviews
  const reviews = generateIndividualReviews(
    playerName,
    studentLearning,
    energy,
    taHours,
    overallRating
  );

  return `
    <div class="ratemyta-header">
      <h3>${playerName}</h3>
      <p class="ratemyta-department">Teaching Assistant · Your University</p>
      <div class="ratemyta-rating">
        <span class="rating-number">${overallRating}</span>
        <span class="rating-max">/ 5</span>
      </div>
      <p class="ratemyta-subtitle">Overall Quality Based on student feedback</p>
    </div>
    
    <div class="ratemyta-tags">
      ${tags.map((tag) => `<span class="tag">${tag}</span>`).join("")}
    </div>
    
    <div class="ratemyta-reviews-list">
      <h4>Student Reviews</h4>
      ${reviews}
    </div>
  `;
}

// Generate individual student reviews
function generateIndividualReviews(
  playerName,
  studentLearning,
  energy,
  taHours,
  overallRating
) {
  const reviews = [];
  const playerNameShort = playerName.split(" ")[0] || playerName;

  // Generate 3-5 reviews based on performance
  if (studentLearning >= 70 && energy >= 50) {
    reviews.push({
      rating: 5,
      difficulty: 3,
      grade: "A",
      wouldTakeAgain: "Yes",
      text: `I really do like ${playerNameShort}- they're so helpful and always available. The feedback is detailed and actually helps you learn. Office hours are really helpful and they explain things clearly. Definitely recommend!`,
      tags: ["Helpful", "Caring"],
    });
    reviews.push({
      rating: 4,
      difficulty: 3,
      grade: "A-",
      wouldTakeAgain: "Yes",
      text: `${playerNameShort} is passionate and great at explaining concepts! My only critique is that sometimes there's a lot of content to cover, but the TA makes it manageable.`,
      tags: ["Amazing feedback", "Accessible outside class"],
    });
    if (taHours > 150) {
      reviews.push({
        rating: 5,
        difficulty: 2,
        grade: "A",
        wouldTakeAgain: "Yes",
        text: `Best TA I've had. ${playerNameShort} goes above and beyond, always responds quickly, and really cares about student learning.`,
        tags: ["Helpful", "Caring", "Accessible outside class"],
      });
    }
  } else if (studentLearning >= 70 && energy < 50) {
    reviews.push({
      rating: 4,
      difficulty: 4,
      grade: "B+",
      wouldTakeAgain: "Yes",
      text: `${playerNameShort} is really knowledgeable and helpful, but sometimes seems tired or overwhelmed. Still, the feedback is great and they know their stuff.`,
      tags: ["Tough grader", "Caring"],
    });
    reviews.push({
      rating: 3,
      difficulty: 4,
      grade: "B",
      wouldTakeAgain: "Maybe",
      text: `The TA is helpful but grading is really strict. You think you're doing well until you get your grade back. Office hours are good though.`,
      tags: ["Tough grader", "Accessible outside class"],
    });
  } else if (studentLearning < 40) {
    reviews.push({
      rating: 1,
      difficulty: 5,
      grade: "C+",
      wouldTakeAgain: "No",
      text: `Honestly a mess. ${playerNameShort} doesn't prepare you for assessments and the grading is all subjective. The lectures don't help with exams.`,
      tags: ["Tough grader", "Graded by few things"],
    });
    reviews.push({
      rating: 2,
      difficulty: 5,
      grade: "C",
      wouldTakeAgain: "No",
      text: `You think you're doing well until the last few weeks. Zero guidance, full memorization. The TA seems distant and unhelpful.`,
      tags: ["Tough grader", "Skip class? You won't pass"],
    });
    reviews.push({
      rating: 1,
      difficulty: 5,
      grade: "B-",
      wouldTakeAgain: "No",
      text: `Get ready for assessments you haven't been preparing for! The TA doesn't seem to care about our learning.`,
      tags: ["Tough grader"],
    });
  } else {
    reviews.push({
      rating: 3,
      difficulty: 3,
      grade: "B",
      wouldTakeAgain: "Maybe",
      text: `${playerNameShort} is okay. Some weeks are helpful, other weeks not so much. The feedback could be better but it's fine.`,
      tags: ["Tough grader"],
    });
    reviews.push({
      rating: 3,
      difficulty: 4,
      grade: "B-",
      wouldTakeAgain: "Maybe",
      text: `The TA exists. They do their job but nothing special. Office hours are available but not always helpful.`,
      tags: ["Accessible outside class"],
    });
  }

  // Add a review based on TA hours if relevant
  if (taHours <= 0) {
    reviews.push({
      rating: 2,
      difficulty: 4,
      grade: "C+",
      wouldTakeAgain: "No",
      text: `${playerNameShort} ran out of hours mid-semester and became completely unavailable. Had to figure everything out on our own.`,
      tags: ["Unavailable"],
    });
  } else if (taHours < 50 && reviews.length < 4) {
    reviews.push({
      rating: 2,
      difficulty: 4,
      grade: "B-",
      wouldTakeAgain: "Maybe",
      text: `The TA seems to have run low on hours. Less available toward the end of the semester.`,
      tags: ["Unavailable"],
    });
  }

  return reviews
    .map(
      (review, index) => `
    <div class="review-item">
      <div class="review-header">
        <span class="review-rating">${review.rating}.0</span>
        <span class="review-difficulty">Difficulty: ${
          review.difficulty
        }.0</span>
      </div>
      <div class="review-meta">
        <span>Grade: ${review.grade}</span>
        <span>Would Take Again: ${review.wouldTakeAgain}</span>
      </div>
      <div class="review-text">${review.text}</div>
      <div class="review-tags">
        ${review.tags
          .map((tag) => `<span class="review-tag">${tag}</span>`)
          .join("")}
      </div>
    </div>
  `
    )
    .join("");
}

// Generate ending based on final stats
function generateEnding() {
  // Check lose conditions first (they override other endings)
  const loseCondition = checkLoseConditions();
  const energy = gameState.stats.energy;
  const studentLearning = gameState.stats.studentLearning;
  const taHours = gameState.stats.taHours;

  if (loseCondition === "outOfHours") {
    return {
      text: "You've run out of your allocated TA hours. You find yourself in an administrative rabbit hole—filling out forms, explaining hour allocations, justifying your time, and navigating bureaucratic processes that take even more time. The system's focus on hours rather than impact has caught up with you.",
      insights: [
        "TA hours are often calculated based on ideal scenarios, not the reality of student needs.",
        "The administrative overhead of tracking and justifying hours is rarely counted in the allocation.",
        "The pressure to stay within hours can conflict with the actual work needed to help students learn.",
      ],
    };
  }

  if (loseCondition === "burnout") {
    return {
      text: "You've reached complete burnout. The semester became unsustainable, and you had to step back. This isn't a failure—it's a system that asks too much of TAs without adequate support.",
      insights: [
        "The hours spent preparing materials, answering emails, and providing emotional support are often invisible.",
        "TAs are often graduate students juggling their own coursework, research, and personal lives.",
        "The expectation to be always available creates unsustainable pressure that benefits no one.",
      ],
    };
  }

  if (studentLearning >= 70 && energy >= 50 && taHours > 0) {
    return {
      text: "You made it through the semester! Students learned well, and you managed your hours and energy effectively. You found a sustainable balance—not perfect, but real. This is what good TA work looks like.",
      insights: [
        "Sustainable teaching requires protecting your own well-being, not just giving everything away.",
        "Students benefit more from consistent, quality support than from a TA who burns out mid-semester.",
        "Managing TA hours effectively is a skill that serves both you and your students in the long run.",
      ],
    };
  }

  if (studentLearning >= 70 && energy < 50) {
    return {
      text: "Students learned well this semester, but you're exhausted. You gave your all, and it showed in student outcomes, but at a personal cost. Remember: sustainable teaching is better teaching.",
      insights: [
        "High learning outcomes don't have to come at the cost of your well-being.",
        "The best TAs are those who can maintain their effectiveness across the entire semester.",
        "Rest and recovery aren't luxuries—they're essential for long-term teaching quality.",
      ],
    };
  }

  if (studentLearning < 50 && taHours > 100) {
    return {
      text: "You managed your hours well, but student learning suffered. Sometimes being too cautious with hours can limit your ability to help. Finding the right balance is the challenge.",
      insights: [
        "Hours management is important, but flexibility is also part of effective teaching.",
        "The goal isn't just to protect your hours—it's to create conditions where students can learn.",
        "Sometimes investing extra hours strategically can lead to better outcomes for everyone.",
      ],
    };
  }

  // Default ending
  return {
    text: "The semester is complete. It was challenging, with ups and downs. You navigated the complexities of being a TA—balancing student needs, your allocated hours, and the demands of the role. This is the reality of teaching.",
    insights: [
      "Every TA faces different challenges, and there's no one 'right' way to do the job.",
      "The invisible work—preparation, communication, emotional labor—is real work.",
      "Students see the tip of the iceberg. The rest is hidden beneath the surface.",
    ],
  };
}

// Setup event listeners
function setupEventListeners() {
  document.getElementById("nextWeekBtn").onclick = nextWeek;
  document.getElementById("restartBtn").onclick = () => {
    localStorage.removeItem("taSimulatorState");
    location.reload();
  };

  // Continue button for events
  const eventContinueBtn = document.getElementById("eventContinueBtn");
  if (eventContinueBtn) {
    eventContinueBtn.onclick = () => {
      showSummary();
    };
  }
}

// Initialize on load
window.addEventListener("DOMContentLoaded", initGame);
