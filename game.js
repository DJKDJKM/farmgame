// Game State
const gameState = {
    gold: 100,
    day: 1,
    season: 'Spring',
    energy: 100,
    maxEnergy: 100,
    inventory: {},
    farm: [],
    selectedSeed: null
};

// Crop Database
const crops = {
    Spring: {
        turnip: { name: '🌱 Turnip', cost: 10, sellPrice: 25, growthTime: 3, emoji: '🌱' },
        carrot: { name: '🥕 Carrot', cost: 15, sellPrice: 40, growthTime: 4, emoji: '🥕' },
        tulip: { name: '🌷 Tulip', cost: 20, sellPrice: 60, growthTime: 5, emoji: '🌷' }
    },
    Summer: {
        tomato: { name: '🍅 Tomato', cost: 25, sellPrice: 70, growthTime: 5, emoji: '🍅' },
        corn: { name: '🌽 Corn', cost: 30, sellPrice: 90, growthTime: 6, emoji: '🌽' },
        melon: { name: '🍉 Melon', cost: 40, sellPrice: 120, growthTime: 7, emoji: '🍉' }
    },
    Fall: {
        pumpkin: { name: '🎃 Pumpkin', cost: 35, sellPrice: 100, growthTime: 6, emoji: '🎃' },
        grape: { name: '🍇 Grape', cost: 45, sellPrice: 130, growthTime: 7, emoji: '🍇' },
        wheat: { name: '🌾 Wheat', cost: 20, sellPrice: 55, growthTime: 4, emoji: '🌾' }
    },
    Winter: {
        cabbage: { name: '🥬 Cabbage', cost: 30, sellPrice: 85, growthTime: 5, emoji: '🥬' },
        potato: { name: '🥔 Potato', cost: 25, sellPrice: 65, growthTime: 5, emoji: '🥔' },
        winterRoot: { name: '🌰 Winter Root', cost: 50, sellPrice: 150, growthTime: 8, emoji: '🌰' }
    }
};

// Initialize Farm Grid (8x6 = 48 plots)
function initFarm() {
    for (let i = 0; i < 48; i++) {
        gameState.farm.push({
            id: i,
            crop: null,
            watered: false,
            growth: 0
        });
    }
    renderFarm();
}

// Render Farm
function renderFarm() {
    const farmDiv = document.getElementById('farm');
    farmDiv.innerHTML = '';

    gameState.farm.forEach(plot => {
        const plotDiv = document.createElement('div');
        plotDiv.className = 'plot';
        if (plot.watered) plotDiv.classList.add('watered');

        if (plot.crop) {
            const cropData = getCropData(plot.crop.type);
            if (plot.growth >= cropData.growthTime) {
                plotDiv.textContent = cropData.emoji;
            } else {
                const stages = ['🌱', '🌿', '🪴'];
                const stageIndex = Math.min(Math.floor(plot.growth / cropData.growthTime * 3), 2);
                plotDiv.textContent = stages[stageIndex];

                const growthSpan = document.createElement('span');
                growthSpan.className = 'growth-stage';
                growthSpan.textContent = `${plot.growth}/${cropData.growthTime}`;
                plotDiv.appendChild(growthSpan);
            }
        }

        plotDiv.onclick = () => handlePlotClick(plot);
        farmDiv.appendChild(plotDiv);
    });
}

// Get current season's crop data
function getCropData(cropType) {
    for (const season in crops) {
        if (crops[season][cropType]) {
            return crops[season][cropType];
        }
    }
    return null;
}

// Handle Plot Click
function handlePlotClick(plot) {
    if (gameState.energy <= 0) {
        showMessage('You are too tired! Sleep to restore energy.', 'error');
        return;
    }

    // Harvest ready crop
    if (plot.crop && plot.growth >= getCropData(plot.crop.type).growthTime) {
        harvestCrop(plot);
    }
    // Plant seed
    else if (!plot.crop && gameState.selectedSeed) {
        plantSeed(plot);
    }
    // Water crop
    else if (plot.crop && !plot.watered) {
        waterPlot(plot);
    }
}

// Plant Seed
function plantSeed(plot) {
    const seedType = gameState.selectedSeed;
    if (!gameState.inventory[seedType] || gameState.inventory[seedType] <= 0) {
        showMessage('You don\'t have any of those seeds!', 'error');
        return;
    }

    gameState.inventory[seedType]--;
    plot.crop = { type: seedType };
    plot.growth = 0;
    plot.watered = false;
    gameState.energy -= 2;

    showMessage(`Planted ${getCropData(seedType).name}!`, 'success');
    updateUI();
}

// Water Plot
function waterPlot(plot) {
    if (plot.watered) {
        showMessage('This crop is already watered!', 'info');
        return;
    }

    plot.watered = true;
    gameState.energy -= 1;
    showMessage('Watered the crop!', 'info');
    updateUI();
}

// Harvest Crop
function harvestCrop(plot) {
    const cropData = getCropData(plot.crop.type);
    const harvestedItem = plot.crop.type + '_harvested';

    gameState.inventory[harvestedItem] = (gameState.inventory[harvestedItem] || 0) + 1;
    plot.crop = null;
    plot.growth = 0;
    plot.watered = false;
    gameState.energy -= 2;

    showMessage(`Harvested ${cropData.name}!`, 'success');
    updateUI();
}

// Next Day
function nextDay() {
    gameState.day++;
    gameState.energy = gameState.maxEnergy;

    // Update seasons
    if (gameState.day % 28 === 0) {
        const seasons = ['Spring', 'Summer', 'Fall', 'Winter'];
        const currentIndex = seasons.indexOf(gameState.season);
        gameState.season = seasons[(currentIndex + 1) % 4];
        showMessage(`Season changed to ${gameState.season}!`, 'info');
    }

    // Grow crops
    gameState.farm.forEach(plot => {
        if (plot.crop && plot.watered) {
            plot.growth++;
            plot.watered = false;
        } else if (plot.crop && !plot.watered) {
            // Crop doesn't grow if not watered
            plot.watered = false;
        }
    });

    showMessage(`Day ${gameState.day} - Good morning!`, 'success');
    updateUI();
}

// Water All Crops
function waterAll() {
    let watered = 0;
    gameState.farm.forEach(plot => {
        if (plot.crop && !plot.watered && gameState.energy > 0) {
            plot.watered = true;
            gameState.energy -= 1;
            watered++;
        }
    });

    if (watered > 0) {
        showMessage(`Watered ${watered} crops!`, 'success');
        updateUI();
    } else {
        showMessage('No crops to water or not enough energy!', 'error');
    }
}

// Buy Seed
function buySeed(seedType, cost) {
    if (gameState.gold < cost) {
        showMessage('Not enough gold!', 'error');
        return;
    }

    gameState.gold -= cost;
    gameState.inventory[seedType] = (gameState.inventory[seedType] || 0) + 1;
    showMessage(`Bought ${getCropData(seedType).name} seed!`, 'success');
    updateUI();
}

// Sell Crop
function sellCrop(cropType) {
    const harvestedItem = cropType + '_harvested';
    if (!gameState.inventory[harvestedItem] || gameState.inventory[harvestedItem] <= 0) {
        showMessage('You don\'t have any to sell!', 'error');
        return;
    }

    const cropData = getCropData(cropType);
    gameState.gold += cropData.sellPrice;
    gameState.inventory[harvestedItem]--;

    if (gameState.inventory[harvestedItem] === 0) {
        delete gameState.inventory[harvestedItem];
    }

    showMessage(`Sold ${cropData.name} for ${cropData.sellPrice} gold!`, 'success');
    updateUI();
}

// Select Seed
function selectSeed(seedType) {
    gameState.selectedSeed = seedType;
    showMessage(`Selected ${getCropData(seedType).name} seeds! Click on empty plots to plant.`, 'info');
    updateUI();
}

// Render Seed Shop
function renderSeedShop() {
    const shopDiv = document.getElementById('seedShop');
    shopDiv.innerHTML = '';

    const seasonalCrops = crops[gameState.season];
    for (const [key, crop] of Object.entries(seasonalCrops)) {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'shop-item';
        itemDiv.innerHTML = `
            <span class="item-name">${crop.name}</span>
            <span class="item-price">${crop.cost}g</span>
        `;
        itemDiv.onclick = () => buySeed(key, crop.cost);
        shopDiv.appendChild(itemDiv);
    }
}

// Render Inventory
function renderInventory() {
    const invDiv = document.getElementById('inventory');
    invDiv.innerHTML = '';

    const seeds = Object.entries(gameState.inventory).filter(([key]) => !key.includes('_harvested'));
    if (seeds.length === 0) {
        invDiv.innerHTML = '<div style="color: #95a5a6; padding: 10px;">No seeds</div>';
        return;
    }

    seeds.forEach(([key, count]) => {
        const cropData = getCropData(key);
        const itemDiv = document.createElement('div');
        itemDiv.className = 'inventory-item';
        itemDiv.style.cursor = 'pointer';
        itemDiv.innerHTML = `
            <span class="item-name">${cropData.name}</span>
            <span class="item-count">${count}</span>
        `;
        itemDiv.onclick = () => selectSeed(key);
        if (gameState.selectedSeed === key) {
            itemDiv.style.borderColor = '#2ecc71';
            itemDiv.style.background = '#d5f4e6';
        }
        invDiv.appendChild(itemDiv);
    });
}

// Render Market
function renderMarket() {
    const marketDiv = document.getElementById('market');
    marketDiv.innerHTML = '';

    const harvested = Object.entries(gameState.inventory).filter(([key]) => key.includes('_harvested'));
    if (harvested.length === 0) {
        marketDiv.innerHTML = '<div style="color: #95a5a6; padding: 10px;">No crops to sell</div>';
        return;
    }

    harvested.forEach(([key, count]) => {
        const cropType = key.replace('_harvested', '');
        const cropData = getCropData(cropType);
        const itemDiv = document.createElement('div');
        itemDiv.className = 'market-item';
        itemDiv.innerHTML = `
            <span class="item-name">${cropData.name}</span>
            <div>
                <span class="item-count">${count}</span>
                <span class="item-price" style="margin-left: 10px;">${cropData.sellPrice}g</span>
            </div>
        `;
        itemDiv.onclick = () => sellCrop(cropType);
        marketDiv.appendChild(itemDiv);
    });
}

// Show Message
function showMessage(text, type = 'info') {
    const messagesDiv = document.getElementById('messages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.textContent = `${new Date().toLocaleTimeString()}: ${text}`;
    messagesDiv.insertBefore(messageDiv, messagesDiv.firstChild);

    // Keep only last 5 messages
    while (messagesDiv.children.length > 5) {
        messagesDiv.removeChild(messagesDiv.lastChild);
    }
}

// Update UI
function updateUI() {
    document.getElementById('gold').textContent = gameState.gold;
    document.getElementById('day').textContent = gameState.day;
    document.getElementById('season').textContent = gameState.season;
    document.getElementById('energy').textContent = gameState.energy;

    renderFarm();
    renderSeedShop();
    renderInventory();
    renderMarket();
}

// Event Listeners
document.getElementById('nextDayBtn').onclick = nextDay;
document.getElementById('waterAllBtn').onclick = waterAll;

// Initialize Game
initFarm();
updateUI();
showMessage('Welcome to Harvest Haven! Buy seeds and start farming!', 'success');
