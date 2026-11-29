let DECKENGINE = {
    /** ##################### FIELDS ###################################  */
    className : 'card',
    modalId : 'selectedCardsModal',
    btnClassName : 'btnSelect',
    deckSets : [
        {
            name : "Rider Waite",
            imageURI : "/tarotdecks/rider/img"
        },
        {
            name : "Sun & Moon",
            imageURI : "/tarotdecks/sun-moon/img"
        },
        {
            name : "White Numen",
            imageURI : "/tarotdecks/white-numen/img"
        },
        {
            name : "Sacred Art",
            imageURI : "/tarotdecks/sacred-art/img"
        },
        {
            name : "Omegaland",
            imageURI : "/tarotdecks/omegaland/img"
        },
        {
            name : "Napo",
            imageURI : "/tarotdecks/napo/img"
        },
        {
            name : "Golden Wheel",
            imageURI : "/tarotdecks/golden-wheel/img"
        },
        {
            name : "Golden Thread",
            imageURI : "/tarotdecks/golden-thread/img"
        },
        {
            name : "Fablemakers",
            imageURI : "/tarotdecks/fablemakers/img"
        },
    ],
    actualDeck: null, // Idx of the Actual Deck,
    isRotationEnabled : false, // If False then the cards can be rotated
    isFullDeckEnabled : false, // If False then only Mayor Cards are allow
    setOfCards: [],
    _isShuffling: false, // Bandera anti-spam del barajado

    /** ##################### METHODS ###################################  */
    initEngine : function () {
        //Verifications
        let arcana = localStorage.getItem('ACTUAL_ARCANA');
        if(arcana === null) localStorage.setItem('ACTUAL_ARCANA', '1');

        let deck = localStorage.getItem('ACTUAL_DECK');
        if(deck === null) localStorage.setItem('ACTUAL_DECK', '0');

        let cardback = localStorage.getItem('ACTUAL_CARDBACK');
        if(cardback === null) localStorage.setItem('ACTUAL_CARDBACK', '1');

        // Cards Events for All Cards
        let cards = document.getElementsByClassName(this.className);
        for (let j = 0; j < cards.length; j++) {
            cards.item(j).addEventListener('click', function(){
                DECKENGINE.activeCard(cards.item(j));
            });
        }
        let btns = document.getElementsByClassName(this.btnClassName);
        for (let j = 0; j < btns.length; j++) {
            btns.item(j).addEventListener('click', function(){
                DECKENGINE.selectCard(btns.item(j).parentElement);
            });
        }
        // OTROS EVENTOS
        document.getElementById('bluredScreen').addEventListener('click', ()=>{ DECKENGINE.activeCard(null); });
        document.getElementById('actualDeckSelect').addEventListener('change', function(event) {
            DECKENGINE.setActualDeck(event.target.value);
        });
        document.getElementById('cardbackSelect').addEventListener('change', function(event) {
            DECKENGINE.setCardBack(event.target.value);
        });
        
        // DEL MENU
        document.getElementById('btnShuffleCards').addEventListener('click', ()=>{ DECKENGINE.shuffleCards(); });
        document.getElementById('btnShowHand').addEventListener('click', ()=>{ DECKENGINE.showSelectedCards(); });
        document.getElementById('btnShuffleOnce').addEventListener('click', ()=>{ DECKENGINE.disperseCards(); });
        document.getElementById('btnCenterOnce').addEventListener('click', ()=>{ DECKENGINE.centerCards(); });
        document.getElementById('btnClearHand').addEventListener('click', ()=>{ DECKENGINE.clearHand(); });
        
        document.getElementById('btnNextArcana').addEventListener('click', ()=>{ DECKENGINE.nextArcana(); });
        document.getElementById('btnSelectDeck').addEventListener('click', ()=>{ 
            document.getElementById('actualDeckSelect').value = DECKENGINE.getActualDeck();
            document.getElementById('actualDeckSelectModal').showModal();
        });
        document.getElementById('btnSelectCardback').addEventListener('click', ()=>{ 
            document.getElementById('cardbackSelect').value = parseInt(localStorage.getItem('ACTUAL_CARDBACK'));
            document.getElementById('cardbackSelectModal').showModal();
        });
        document.getElementById(this.modalId).addEventListener('close', ()=>{ DECKENGINE.activeCard(null)});
        document.getElementById('btnHelp').addEventListener('click', ()=>{ DECKENGINE.showAboutModal(); });
        document.getElementById('fullDeckCheck').addEventListener('click', ()=>{ DECKENGINE.selectSetOfCards(); });
        document.getElementById('rotationCheck').addEventListener('click', ()=>{ DECKENGINE.selectRotation(); });
        
        // Coloca los Ajustes Guardatos por el Usuario.
        this.setArcana(parseInt(localStorage.getItem('ACTUAL_ARCANA')))
        this.setActualDeck(parseInt(localStorage.getItem('ACTUAL_DECK')))
        this.setCardBack(parseInt(localStorage.getItem('ACTUAL_CARDBACK')))
        this.selectSetOfCards(); // Verifica el Set de Cartas
        this.selectRotation(); // Verifica la rotacion del Set de Cartas al Barajar
        //this.showAboutModal()
    },

    // Card Manage
    showSelectedCards : function(){
        this.activeCard(undefined);
        document.getElementById(this.modalId).showModal();
    },
    selectCard : function(element){
        let actualCardCount = document.getElementById(this.modalId).childNodes.length;
        requestAnimationFrame(()=>{
            element.style.left = '-200px';
            element.style.top  = '-200px';
            element.style.transform = 'rotate(0deg)'; // Limpiar tilt de barajado
            let imgNumber = element.id.toString().split('-')[1];
            let imgElement = document.createElement('img'); 
            imgElement.src = '.'+this.deckSets[this.getActualDeck()].imageURI+'/'+imgNumber+'.jpg'
            imgElement.style.transform = 'rotate('+(180*parseInt(element.dataset.rotated))+'deg)';
            imgElement.classList.add('group-'+element.dataset.deckgroup)
            let spanElement = document.createElement('a'); 
            spanElement.style.setProperty('--cardCount', "'"+(++actualCardCount))+"'";
            spanElement.target = '_blank';
            spanElement.href = './docs.html?card='+imgNumber;
            spanElement.appendChild(imgElement)
            document.getElementById(this.modalId).appendChild(spanElement)
        });
    },
    activeCard : async function(element) {
        requestAnimationFrame(()=>{
            let cards = this.setOfCards; //document.getElementsByClassName(this.className);
            if(element === null){
                for (let j = 0; j < cards.length; j++) {
                    cards.item(j).classList.remove('active', 'inactive');
                }
                return null;
            }
            if(element === undefined){
                for (let j = 0; j < cards.length; j++) {
                    cards.item(j).classList.add('inactive'); 
                    cards.item(j).classList.remove('active');
                }
                return undefined;
            }
            let fstValueA = element.classList.contains('active');
            let fstValueI = element.classList.contains('inactive');
            for (let j = 0; j < cards.length; j++) {
                if(fstValueA || fstValueI){
                    cards.item(j).classList.remove('active', 'inactive');
                }else{
                    if(element === cards.item(j)){ 
                        cards.item(j).classList.add('active'); 
                        cards.item(j).classList.remove('inactive');
                    }else{
                        cards.item(j).classList.add('inactive'); 
                    }
                }
            }
        })
    },
    clearHand : function() {
        document.getElementById(this.modalId).innerHTML = '';
    },
    //----------------------------------------------------------

    // Deck Manage
    getActualDeck : function(){
        let savedDeck = localStorage.getItem('ACTUAL_DECK');
        if(savedDeck === null){
            localStorage.setItem('ACTUAL_DECK', '0');
            return 0;
        }
        return parseInt(savedDeck); 
    },
    setActualDeck : function(selectedDeck = 0){
        localStorage.setItem('ACTUAL_DECK', selectedDeck);
        document.getElementById('actualDeckSelectPreview').src = '.'+DECKENGINE.deckSets[selectedDeck].imageURI+'/0.jpg'
        this.actualDeck = selectedDeck;
        return this.actualDeck;
    },
    setCardBack : function(cardback) {
        localStorage.setItem('ACTUAL_CARDBACK', cardback);
        let cards = document.getElementsByClassName(this.className); // For all Cards
        for (let j = 0; j < cards.length; j++) {
            cards.item(j).classList.remove('card-1', 'card-2', 'card-3', 'card-4', 'card-5', 'card-6', 'card-7', 'card-8', 'card-9', 'card-10', 'card-11');
            cards.item(j).classList.add('card-'+cardback);
        }
        document.getElementById('cardbackSelectPreview').src = './cardbacks/'+cardback+'.jpg'
    },
    //----------------------------------------------------------
        
    // Arcanas Management
    nextArcana : function(){
        const MAX_ARCANA = 33;
        let actualArcana = parseInt(localStorage.getItem('ACTUAL_ARCANA'));; 
        actualArcana++; actualArcana = actualArcana > MAX_ARCANA ? 1 : actualArcana;
        this.setArcana(actualArcana);
    },
    setArcana : function(actualArcana){
        document.getElementById('bluredScreen').dataset.arcana = actualArcana;
        document.getElementById('bluredScreen').style.setProperty('background-image', "url('./arcanas/"+actualArcana+".jpg')", "important");
        localStorage.setItem('ACTUAL_ARCANA', actualArcana);
    },
    //----------------------------------------------------------

    // Shuffle Cards Methods

    /** Muestra u oculta el overlay "Barajando..." */
    _setShuffleOverlay : function(visible) {
        const overlay = document.getElementById('shuffleOverlay');
        if (!overlay) return;
        if (visible) {
            overlay.classList.add('visible');
        } else {
            overlay.classList.remove('visible');
        }
    },

    /** Aplica/quita la clase .shuffling a todas las cartas del set actual */
    _setShufflingClass : function(active) {
        const cards = this.setOfCards;
        for (let j = 0; j < cards.length; j++) {
            if (active) {
                cards.item(j).classList.add('shuffling');
            } else {
                cards.item(j).classList.remove('shuffling');
            }
        }
    },

    /**
     * Mueve cada carta de forma escalonada (staggered) hacia posiciones dispersas.
     * Cada carta recibe un pequeño delay individual para dar sensación orgánica de barajado.
     * @param {number} [staggerMs=18]  Delay entre carta y carta (ms)
     * @param {number} [spreadFactor=1] Factor de dispersión (1 = normal)
     */
    disperseCards : function (staggerMs = 18, spreadFactor = 1) {
        const w_max = (window.innerWidth - 200) * spreadFactor;
        const h_max = (window.innerHeight - 250) * spreadFactor;
        const cards = this.setOfCards;

        for (let j = 0; j < cards.length; j++) {
            const card = cards.item(j);
            const delay = j * staggerMs;

            setTimeout(() => {
                requestAnimationFrame(() => {
                    const targetLeft = 50 + Math.floor(Math.random() * w_max);
                    const targetTop  = 50 + Math.floor(Math.random() * h_max);

                    // Rotación visual aleatoria sutil (±15°) para dar sensación de barajado físico
                    const tiltDeg = (Math.random() - 0.5) * 30;

                    card.style.left = targetLeft + 'px';
                    card.style.top  = targetTop  + 'px';
                    card.style.transform = `rotate(${tiltDeg}deg)`;

                    // Rotación de cara (invertida) si la opción está activa
                    if (this.isRotationEnabled) {
                        const rotated = Math.round(Math.random());
                        card.dataset.rotated = rotated;
                    }

                    // z-index aleatorio para que se superpongan de forma natural
                    let zindex = Math.floor(Math.random() * 7) + 3;
                    card.style.zIndex = zindex;
                });
            }, delay);
        }
    },

    /**
     * Centra las cartas en el mazo de forma escalonada,
     * con pequeñas variaciones de posición y un tilt mínimo residual.
     * @param {number} [staggerMs=12]  Delay entre carta y carta (ms)
     */
    centerCards : function (staggerMs = 12) {
        const w_half = (window.innerWidth  / 2) - 45;  // Centrado en ancho de carta (90px)
        const h_half = (window.innerHeight / 2) - 75;  // Centrado en alto de carta (150px)
        const cards = this.setOfCards;

        for (let j = 0; j < cards.length; j++) {
            const card = cards.item(j);
            const delay = j * staggerMs;

            setTimeout(() => {
                requestAnimationFrame(() => {
                    // Pequeña dispersión residual para dar volumen al mazo
                    const jitterX = (Math.random() - 0.5) * 24;
                    const jitterY = (Math.random() - 0.5) * 16;
                    // Inclinación mínima residual de mazo apilado
                    const tiltDeg = (Math.random() - 0.5) * 6;

                    card.style.left      = (w_half + jitterX) + 'px';
                    card.style.top       = (h_half + jitterY) + 'px';
                    card.style.transform = `rotate(${tiltDeg}deg)`;
                    card.style.zIndex    = j + 3;
                });
            }, delay);
        }
    },

    /**
     * Orquesta la animación completa de barajado tipo "riffle":
     * 3 rondas de dispersión ↔ centralización con timings naturales.
     */
    shuffleCards : function(){
        // Bloquear si ya está barajando
        if (this._isShuffling) return;
        this._isShuffling = true;

        // Limpiar la mano
        document.getElementById(this.modalId).innerHTML = '';

        // Número de cartas para calcular duración del stagger
        const cardCount  = this.setOfCards.length;
        const staggerDisp = Math.max(8, Math.min(20, 600 / cardCount));
        const staggerCent = Math.max(6, Math.min(14, 400 / cardCount));
        const dispDuration = cardCount * staggerDisp + 950;  // tiempo que tarda la dispersión
        const centDuration = cardCount * staggerCent + 950;  // tiempo que tarda el centrado

        // Mostrar overlay y clase de animación
        this._setShuffleOverlay(true);
        this._setShufflingClass(true);

        // ── Ronda 1 ──────────────────────────────────────────────────
        this.disperseCards(staggerDisp, 1);

        setTimeout(() => {
            this.centerCards(staggerCent);

            // ── Ronda 2 ───────────────────────────────────────────────
            setTimeout(() => {
                this.disperseCards(staggerDisp, 0.9);

                setTimeout(() => {
                    this.centerCards(staggerCent);

                    // ── Ronda 3 (final) ───────────────────────────────
                    setTimeout(() => {
                        this.disperseCards(staggerDisp, 1.05);

                        // Fin del barajado: ocultar overlay y limpiar clases
                        setTimeout(() => {
                            this._setShuffleOverlay(false);
                            this._setShufflingClass(false);
                            this._isShuffling = false;
                        }, dispDuration + 400);

                    }, centDuration);
                }, dispDuration);
            }, centDuration);
        }, dispDuration);
    },
    //----------------------------------------------------------

    selectSetOfCards : function() {
        requestAnimationFrame(()=>{
            let cards = document.getElementsByClassName(this.className); 
            for (let j = 0; j < cards.length; j++) {
                cards.item(j).style.left = '-200px';
                cards.item(j).style.top = '-200px';
                cards.item(j).style.transform = 'rotate(0deg)';
            }
            this._isShuffling = false;
            this._setShuffleOverlay(false);
            this.clearHand();
            let state = document.getElementById('fullDeckCheck').checked;
            if(state){ 
                this.isFullDeckEnabled = true;
                this.setOfCards = document.getElementsByClassName(this.className); 
            }else{
                this.isFullDeckEnabled = false;
                this.setOfCards = document.querySelectorAll('div[data-deckgroup="mayor"]'); 
            }
        });
    },
    selectRotation : function() {
        requestAnimationFrame(()=>{
            let cards = document.getElementsByClassName(this.className); 
            for (let j = 0; j < cards.length; j++) {
                cards.item(j).style.left = '-200px';
                cards.item(j).style.top = '-200px';
                cards.item(j).style.transform = 'rotate(0deg)';
                cards.item(j).dataset.rotated = '0';
            }
            this.clearHand();
            this.isRotationEnabled = document.getElementById('rotationCheck').checked;
        });
    },
    //----------------------------------------------------------

    showAboutModal : function(){
        document.getElementById('tarotProModal').showModal();
    },
};




