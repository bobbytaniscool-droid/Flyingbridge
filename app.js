// --- ENUMS & CONSTANTS ---
const SUITS = { CLUBS: '♣', DIAMONDS: '♦', HEARTS: '♥', SPADES: '♠' };
const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
const BID_RANKS = ['♣', '♦', '♥', '♠', 'NT'];
const PHASES = { LOBBY: 'LOBBY', BIDDING: 'BIDDING', PARTNER_CALL: 'PARTNER_CALL', PLAYING: 'PLAYING', SCORING: 'SCORING' };

// --- CORE LOGIC ---
class Deck {
    constructor() { this.cards = []; this.build(); this.shuffle(); }
    build() {
        Object.values(SUITS).forEach(suit => {
            RANKS.forEach(rank => this.cards.push({ suit, rank, isRed: suit === '♥' || suit === '♦' }));
        });
    }
    shuffle() {
        for (let i = this.cards.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
        }
    }
    deal() { return [this.cards.splice(0, 13), this.cards.splice(0, 13), this.cards.splice(0, 13), this.cards.splice(0, 13)]; }
}

class GameRules {
    // 1. The Wash (Rule of 4) Evaluator
    static evaluateHand(hand) {
        let points = 0;
        let suitCounts = { '♣': 0, '♦': 0, '♥': 0, '♠': 0 };

        hand.forEach(card => {
            if (card.rank === 'A') points += 4;
            if (card.rank === 'K') points += 3;
            if (card.rank === 'Q') points += 2;
            if (card.rank === 'J') points += 1;
            suitCounts[card.suit]++;
        });

        // +1 for each card after the 4th in a suit
        Object.values(suitCounts).forEach(count => {
            if (count > 4) points += (count - 4);
        });

        return points;
    }

    // 4. The "Broken Trump" Rule Validator
    static isValidPlay(card, hand, leadingSuit, trumpSuit, isTrumpBroken) {
        // Must follow suit if possible
        const hasLeadingSuit = hand.some(c => c.suit === leadingSuit);
        if (leadingSuit && hasLeadingSuit && card.suit !== leadingSuit) return false;

        // Broken Trump logic: Cannot lead with trump unless broken or only trumps left
        if (!leadingSuit && card.suit === trumpSuit && !isTrumpBroken && trumpSuit !== 'NT') {
            const hasOnlyTrumps = hand.every(c => c.suit === trumpSuit);
            if (!hasOnlyTrumps) return false; 
        }
        return true;
    }
}

// --- STATE MANAGEMENT ---
class GameState {
    constructor(isOnline = false) {
        this.isOnline = isOnline;
        this.phase = PHASES.LOBBY;
        this.players = [[], [], [], []]; // Array of hands
        this.currentTurn = 0;
        this.bids = [];
        this.highestBid = null;
        this.trumpSuit = null;
        this.calledCard = null;
        this.isTrumpBroken = false;
        this.currentTrick = [];
    }

    startGame() {
        let deck, handsValid = false;
        // The Wash: Reshuffle until everyone has >= 4 points
        while (!handsValid) {
            deck = new Deck();
            this.players = deck.deal();
            handsValid = this.players.every(hand => GameRules.evaluateHand(hand) >= 4);
            if(!handsValid) console.log("The Wash triggered! Reshuffling...");
        }
        
        this.phase = PHASES.BIDDING;
        this.syncState();
        UIController.renderBidding();
    }

    playCard(playerIndex, cardIndex) {
        // Implementation of trick play, updating `isTrumpBroken` if trump is played on a non-trump lead
        // ... (Truncated for architectural overview)
    }

    syncState() {
        if (this.isOnline) Networking.pushState(this);
        else UIController.render(this);
    }
}

// --- NETWORKING (Firebase Wrapper) ---
// --- NETWORKING (Firebase Wrapper) ---
class Networking {
    static db = firebase.database(); 
    static roomRef = null;

    static hostGame() {
        const roomCode = Math.random().toString(36).substring(2, 6).toUpperCase();
        this.roomRef = this.db.ref('rooms/' + roomCode);
        console.log(`Hosted room: ${roomCode}`);
        return roomCode;
    }
}

// --- UI CONTROLLER ---
class UIController {
    static render(state) {
        if (!state.isOnline) {
            this.showPrivacyShield(`Pass device to Player ${state.currentTurn + 1}`);
        }

        const handContainer = document.getElementById('hand-cards');
        handContainer.innerHTML = '';

        const currentHand = state.players[state.currentTurn];
        currentHand.forEach((card) => {
            const cardDiv = document.createElement('div');
            cardDiv.className = `card ${card.isRed ? 'red' : 'black'}`;
            
            cardDiv.innerHTML = `
                <div style="text-align: left;">${card.rank}</div>
                <div style="font-size: 2rem; text-align: center;">${card.suit}</div>
                <div style="text-align: right;">${card.rank}</div>
            `;
            
            handContainer.appendChild(cardDiv);
        });
    }

    static showPrivacyShield(message) {
        document.getElementById('shield-player-name').innerText = message;
        document.getElementById('privacy-shield').classList.remove('hidden');
    }
}

// --- EVENT LISTENERS ---
// --- EVENT LISTENERS ---

// 1. Pass & Play Button
document.getElementById('btn-pass-play').addEventListener('click', () => {
    document.getElementById('screen-lobby').classList.remove('active');
    
    // FIX: Remove hidden AND add active so the screen actually displays
    document.getElementById('screen-game').classList.remove('hidden');
    document.getElementById('screen-game').classList.add('active'); 
    
    const game = new GameState(false);
    game.startGame(); 
    UIController.render(game); 
});

// 2. Host Online Button
document.getElementById('btn-host-online').addEventListener('click', () => {
    document.getElementById('screen-lobby').classList.remove('active');
    
    // FIX: Remove hidden AND add active
    document.getElementById('screen-game').classList.remove('hidden');
    document.getElementById('screen-game').classList.add('active'); 
    
    const roomCode = Networking.hostGame();
    document.getElementById('turn-indicator').innerText = `Room Code: ${roomCode} - Waiting...`;
    
    const game = new GameState(true);
    game.startGame();
});

// 3. Join Online Button
document.getElementById('btn-join-online').addEventListener('click', () => {
    const codeInput = document.getElementById('room-code').value.toUpperCase();
    if (codeInput.length < 4) {
        alert("Please enter a valid 4-character room code.");
        return;
    }
    
    document.getElementById('screen-lobby').classList.remove('active');
    
    // FIX: Remove hidden AND add active
    document.getElementById('screen-game').classList.remove('hidden');
    document.getElementById('screen-game').classList.add('active'); 
    
    document.getElementById('turn-indicator').innerText = `Joined Room: ${codeInput}`;
});

// 4. Privacy Shield Reveal
document.getElementById('btn-reveal-hand').addEventListener('click', () => {
    document.getElementById('privacy-shield').classList.add('hidden');
});

