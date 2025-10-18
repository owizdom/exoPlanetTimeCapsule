// NASA API Configuration
const NASA_API_KEY = 'r5s2eIIlC3obbPBdWEWT5ZN8Xjod5JOezZCvnce0';
const NASA_TAP_BASE_URL = 'https://exoplanetarchive.ipac.caltech.edu/TAP/sync';

// Global state
let exoplanets = [];
let selectedExoplanet = null;
let messages = JSON.parse(localStorage.getItem('exoplanetMessages') || '[]');

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    loadExoplanets();
    loadMessages();
    updateStatistics();
    setupEventListeners();
});

// Event Listeners
function setupEventListeners() {
    // Search functionality
    document.getElementById('exoplanet-search').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            searchExoplanets();
        }
    });

    // Character count for message textarea
    document.getElementById('message-content').addEventListener('input', function() {
        const charCount = this.value.length;
        document.getElementById('char-count').textContent = charCount;
        
        if (charCount > 500) {
            this.value = this.value.substring(0, 500);
            document.getElementById('char-count').textContent = '500';
        }
    });
}

// Load exoplanets from NASA API
async function loadExoplanets() {
    const loading = document.getElementById('loading');
    const grid = document.getElementById('exoplanet-grid');
    
    loading.style.display = 'block';
    grid.innerHTML = '';

    try {
        // Using the TAP service as recommended in the documentation
        const query = `
            SELECT TOP 20 
                pl_name, 
                hostname, 
                pl_orbper, 
                pl_bmasse, 
                pl_rade, 
                pl_dens, 
                pl_eqt, 
                st_dist, 
                st_teff, 
                st_rad, 
                st_mass,
                discoverymethod,
                disc_year
            FROM ps 
            WHERE pl_name IS NOT NULL 
            AND st_dist IS NOT NULL
            ORDER BY st_dist ASC
        `;

        const response = await fetch(`${NASA_TAP_BASE_URL}?query=${encodeURIComponent(query)}&format=json`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        exoplanets = data.data || [];
        
        displayExoplanets(exoplanets);
        
    } catch (error) {
        console.error('Error loading exoplanets:', error);
        // Fallback to sample data if API fails
        loadSampleExoplanets();
    } finally {
        loading.style.display = 'none';
    }
}

// Fallback sample data
function loadSampleExoplanets() {
    exoplanets = [
        {
            pl_name: "Kepler-442b",
            hostname: "Kepler-442",
            pl_orbper: 112.3053,
            pl_bmasse: 2.36,
            pl_rade: 1.34,
            pl_dens: 4.43,
            pl_eqt: 233,
            st_dist: 342.0,
            st_teff: 4402,
            st_rad: 0.598,
            st_mass: 0.61,
            discoverymethod: "Transit",
            disc_year: 2015
        },
        {
            pl_name: "Proxima Centauri b",
            hostname: "Proxima Centauri",
            pl_orbper: 11.186,
            pl_bmasse: 1.27,
            pl_rade: 1.07,
            pl_dens: 5.7,
            pl_eqt: 234,
            st_dist: 1.301,
            st_teff: 3042,
            st_rad: 0.141,
            st_mass: 0.12,
            discoverymethod: "Radial Velocity",
            disc_year: 2016
        },
        {
            pl_name: "TRAPPIST-1e",
            hostname: "TRAPPIST-1",
            pl_orbper: 6.099,
            pl_bmasse: 0.692,
            pl_rade: 0.92,
            pl_dens: 5.65,
            pl_eqt: 251,
            st_dist: 12.43,
            st_teff: 2559,
            st_rad: 0.117,
            st_mass: 0.089,
            discoverymethod: "Transit",
            disc_year: 2017
        },
        {
            pl_name: "GJ 1214b",
            hostname: "GJ 1214",
            pl_orbper: 1.5804,
            pl_bmasse: 6.26,
            pl_rade: 2.68,
            pl_dens: 1.87,
            pl_eqt: 400,
            st_dist: 14.55,
            st_teff: 3026,
            st_rad: 0.211,
            st_mass: 0.157,
            discoverymethod: "Transit",
            disc_year: 2009
        },
        {
            pl_name: "HD 40307g",
            hostname: "HD 40307",
            pl_orbper: 197.8,
            pl_bmasse: 7.1,
            pl_rade: 2.0,
            pl_dens: 4.0,
            pl_eqt: 200,
            st_dist: 41.8,
            st_teff: 4977,
            st_rad: 0.77,
            st_mass: 0.77,
            discoverymethod: "Radial Velocity",
            disc_year: 2012
        }
    ];
    
    displayExoplanets(exoplanets);
}

// Display exoplanets in the grid
function displayExoplanets(planets) {
    const grid = document.getElementById('exoplanet-grid');
    grid.innerHTML = '';

    planets.forEach(planet => {
        const card = document.createElement('div');
        card.className = 'exoplanet-card';
        card.onclick = () => selectExoplanet(planet);
        
        const distance = planet.st_dist ? `${planet.st_dist.toFixed(1)} light-years` : 'Unknown distance';
        const period = planet.pl_orbper ? `${planet.pl_orbper.toFixed(1)} days` : 'Unknown period';
        const mass = planet.pl_bmasse ? `${planet.pl_bmasse.toFixed(2)} Earth masses` : 'Unknown mass';
        const radius = planet.pl_rade ? `${planet.pl_rade.toFixed(2)} Earth radii` : 'Unknown radius';
        const temp = planet.pl_eqt ? `${planet.pl_eqt.toFixed(0)}K` : 'Unknown temperature';
        
        card.innerHTML = `
            <h4>${planet.pl_name || 'Unknown Planet'}</h4>
            <p><strong>Host Star:</strong> ${planet.hostname || 'Unknown'}</p>
            <p><strong>Distance:</strong> <span class="distance">${distance}</span></p>
            <p><strong>Orbital Period:</strong> ${period}</p>
            <p><strong>Mass:</strong> ${mass}</p>
            <p><strong>Radius:</strong> ${radius}</p>
            <p><strong>Temperature:</strong> ${temp}</p>
            <p><strong>Discovery:</strong> ${planet.discoverymethod || 'Unknown'} (${planet.disc_year || 'Unknown'})</p>
        `;
        
        grid.appendChild(card);
    });
}

// Search exoplanets
function searchExoplanets() {
    const searchTerm = document.getElementById('exoplanet-search').value.toLowerCase();
    
    if (searchTerm === '') {
        displayExoplanets(exoplanets);
        return;
    }
    
    const filtered = exoplanets.filter(planet => 
        (planet.pl_name && planet.pl_name.toLowerCase().includes(searchTerm)) ||
        (planet.hostname && planet.hostname.toLowerCase().includes(searchTerm)) ||
        (planet.discoverymethod && planet.discoverymethod.toLowerCase().includes(searchTerm))
    );
    
    displayExoplanets(filtered);
}

// Select an exoplanet for messaging
function selectExoplanet(planet) {
    selectedExoplanet = planet;
    
    const selectedDiv = document.getElementById('selected-exoplanet');
    const composer = document.getElementById('message-composer');
    
    selectedDiv.innerHTML = `
        <h4>${planet.pl_name}</h4>
        <p><strong>Host Star:</strong> ${planet.hostname}</p>
        <p><strong>Distance:</strong> ${planet.st_dist ? `${planet.st_dist.toFixed(1)} light-years` : 'Unknown'}</p>
        <p><strong>Discovery Method:</strong> ${planet.discoverymethod || 'Unknown'}</p>
    `;
    
    // Calculate delivery time
    const deliveryTime = calculateDeliveryTime(planet.st_dist);
    const deliveryInfo = document.getElementById('delivery-info');
    deliveryInfo.innerHTML = `
        <h4>📡 Message Delivery Information</h4>
        <p><strong>Travel Time:</strong> ${deliveryTime.years} years, ${deliveryTime.days} days</p>
        <p><strong>Arrival Date:</strong> ${deliveryTime.arrivalDate}</p>
        <p><strong>Status:</strong> Your message will travel at the speed of light</p>
    `;
    
    composer.style.display = 'block';
    composer.scrollIntoView({ behavior: 'smooth' });
}

// Calculate delivery time based on distance
function calculateDeliveryTime(distance) {
    if (!distance) {
        return {
            years: 'Unknown',
            days: 'Unknown',
            arrivalDate: 'Unknown'
        };
    }
    
    const lightYears = distance;
    const years = Math.floor(lightYears);
    const days = Math.floor((lightYears - years) * 365.25);
    
    const arrivalDate = new Date();
    arrivalDate.setFullYear(arrivalDate.getFullYear() + years);
    arrivalDate.setDate(arrivalDate.getDate() + days);
    
    return {
        years: years,
        days: days,
        arrivalDate: arrivalDate.toLocaleDateString()
    };
}

// Send message
function sendMessage() {
    const senderName = document.getElementById('sender-name').value.trim();
    const messageContent = document.getElementById('message-content').value.trim();
    
    if (!messageContent) {
        alert('Please enter a message!');
        return;
    }
    
    if (!selectedExoplanet) {
        alert('Please select an exoplanet first!');
        return;
    }
    
    const message = {
        id: Date.now(),
        exoplanet: selectedExoplanet.pl_name,
        hostStar: selectedExoplanet.hostname,
        distance: selectedExoplanet.st_dist,
        sender: senderName || 'Anonymous',
        content: messageContent,
        timestamp: new Date().toISOString(),
        deliveryTime: calculateDeliveryTime(selectedExoplanet.st_dist),
        status: 'in-transit'
    };
    
    messages.push(message);
    localStorage.setItem('exoplanetMessages', JSON.stringify(messages));
    
    // Reset form
    document.getElementById('sender-name').value = '';
    document.getElementById('message-content').value = '';
    document.getElementById('char-count').textContent = '0';
    
    // Hide composer
    document.getElementById('message-composer').style.display = 'none';
    
    // Update display
    loadMessages();
    updateStatistics();
    
    // Show success message
    showNotification('Message sent to the cosmos! 🌌', 'success');
}

// Cancel message
function cancelMessage() {
    document.getElementById('message-composer').style.display = 'none';
    document.getElementById('sender-name').value = '';
    document.getElementById('message-content').value = '';
    document.getElementById('char-count').textContent = '0';
    selectedExoplanet = null;
}

// Load and display messages
function loadMessages() {
    const container = document.getElementById('messages-container');
    container.innerHTML = '';
    
    if (messages.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #888; padding: 2rem;">No messages sent yet. Be the first to send a message to the cosmos!</p>';
        return;
    }
    
    // Sort messages by timestamp (newest first)
    const sortedMessages = messages.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    sortedMessages.forEach(message => {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message-item';
        
        const deliveryTime = calculateDeliveryTime(message.distance);
        const isDelivered = new Date() >= new Date(message.deliveryTime.arrivalDate);
        
        messageDiv.innerHTML = `
            <div class="message-header">
                <div class="message-exoplanet">${message.exoplanet}</div>
                <div class="message-date">${new Date(message.timestamp).toLocaleDateString()}</div>
            </div>
            <div class="message-content">${message.content}</div>
            <div class="message-meta">
                <div>
                    <strong>From:</strong> ${message.sender} | 
                    <strong>To:</strong> ${message.hostStar} | 
                    <strong>Distance:</strong> ${message.distance ? `${message.distance.toFixed(1)} light-years` : 'Unknown'}
                </div>
                <div class="delivery-status ${isDelivered ? 'delivered' : 'in-transit'}">
                    ${isDelivered ? 'Delivered' : 'In Transit'}
                </div>
            </div>
        `;
        
        container.appendChild(messageDiv);
    });
}

// Filter messages
function filterMessages(filter) {
    const buttons = document.querySelectorAll('.filter-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    const container = document.getElementById('messages-container');
    const allMessages = document.querySelectorAll('.message-item');
    
    allMessages.forEach(message => {
        const status = message.querySelector('.delivery-status');
        const isDelivered = status.classList.contains('delivered');
        
        switch(filter) {
            case 'all':
                message.style.display = 'block';
                break;
            case 'recent':
                message.style.display = 'block';
                break;
            case 'delivered':
                message.style.display = isDelivered ? 'block' : 'none';
                break;
        }
    });
}

// Update statistics
function updateStatistics() {
    const totalMessages = messages.length;
    const uniqueExoplanets = new Set(messages.map(m => m.exoplanet)).size;
    const totalDistance = messages.reduce((sum, m) => sum + (m.distance || 0), 0);
    const deliveredMessages = messages.filter(m => {
        const deliveryTime = calculateDeliveryTime(m.distance);
        return new Date() >= new Date(deliveryTime.arrivalDate);
    }).length;
    
    document.getElementById('total-messages').textContent = totalMessages;
    document.getElementById('total-exoplanets').textContent = uniqueExoplanets;
    document.getElementById('total-distance').textContent = totalDistance.toFixed(1);
    document.getElementById('delivered-messages').textContent = deliveredMessages;
}

// Scroll to exoplanet selector
function scrollToExoplanetSelector() {
    document.getElementById('exoplanet-selector').scrollIntoView({ behavior: 'smooth' });
}

// Show notification
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? 'linear-gradient(45deg, #00ff88, #00d4ff)' : '#ff00ff'};
        color: white;
        padding: 1rem 2rem;
        border-radius: 10px;
        font-family: 'Space Mono', monospace;
        font-weight: bold;
        z-index: 1000;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add CSS animations for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);
