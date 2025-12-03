class DialogueSystem {
    constructor() {
        this.dialogueText = document.getElementById('dialogueText');
        this.audioIndicator = document.getElementById('audioIndicator');
        
        // Guion sobre agujeros negros con datos curiosos
        // Cada entrada tiene el texto y la ruta al archivo de audio correspondiente
        this.script = [
            {
                text: "Los agujeros negros son regiones del espacio-tiempo donde la gravedad es tan intensa que nada, ni siquiera la luz, puede escapar.",
                audio: "sounds/dialogue1.mp3"
            },
            {
                text: "El horizonte de eventos es el punto de no retorno. Una vez que lo cruzas, estás destinado a caer hacia la singularidad central.",
                audio: "sounds/dialogue2.mp3"
            },
            {
                text: "El tiempo se dilata cerca de un agujero negro. Para un observador externo, verías a alguien cayendo congelarse en el tiempo al acercarse al horizonte.",
                audio: "sounds/dialogue3.mp3"
            },
            {
                text: "Sagitario A* es el agujero negro supermasivo en el centro de nuestra galaxia, con una masa de 4 millones de veces la del Sol.",
                audio: "sounds/dialogue4.mp3"
            },
            {
                text: "Los agujeros negros pueden rotar. Un agujero negro giratorio arrastra el espacio-tiempo a su alrededor, creando un efecto llamado 'ergosfera'.",
                audio: "sounds/dialogue5.mp3"
            },
            {
                text: "Si cayeras en un agujero negro, serías estirado en un proceso llamado 'espaguetización' debido a las fuerzas de marea extremas.",
                audio: "sounds/dialogue6.mp3"
            },
            {
                text: "Los agujeros negros pueden fusionarse. Cuando dos colisionan, crean ondas gravitacionales que viajan por el universo a la velocidad de la luz.",
                audio: "sounds/dialogue7.mp3"
            }
        ];
        
        this.currentIndex = 0;
        this.isTyping = false;
        this.typingSpeed = 50; // ms por caracter
        this.pauseBetweenParagraphs = 2000; // ms entre párrafos
        
        // Audio actual
        this.currentAudio = null;
        
        // 📝 Mostrar mensaje inicial estático antes de empezar
        this.showWelcomeMessage();
        
        // ⚠️ NO iniciar automáticamente, esperar interacción del usuario
        // this.startDialogue(); se llamará manualmente desde index.js
    }
    
    showWelcomeMessage() {
        // Mostrar mensaje de bienvenida sin audio
        this.dialogueText.textContent = "Presiona START GAME para comenzar tu viaje hacia el horizonte de eventos...";
        this.dialogueText.style.opacity = '1';
    }
    
    playAudio(audioPath) {
        // Detener audio anterior si existe
        if (this.currentAudio) {
            this.currentAudio.pause();
            this.currentAudio.currentTime = 0;
        }
        
        // Crear y reproducir nuevo audio
        this.currentAudio = new Audio(audioPath);
        this.currentAudio.volume = 0.3; // Volumen moderado
        
        // Mostrar indicador visual cuando el audio está reproduciéndose
        this.currentAudio.onplay = () => {
            this.audioIndicator.style.display = 'flex';
        };
        
        this.currentAudio.onended = () => {
            this.audioIndicator.style.display = 'none';
        };
        
        this.currentAudio.onerror = () => {
            console.warn(`No se pudo cargar el audio: ${audioPath}`);
            this.audioIndicator.style.display = 'none';
        };
        
        // Reproducir el audio
        this.currentAudio.play().catch(err => {
            console.warn('Error al reproducir audio:', err);
        });
        
        return this.currentAudio;
    }
    
    async typeText(text, audioPath) {
        this.isTyping = true;
        this.dialogueText.textContent = '';
        this.dialogueText.classList.remove('fade-out');
        
        // 🚀 Iniciar audio de forma no-bloqueante
        this.playAudio(audioPath);
        
        // 🎯 Usar velocidad fija optimizada (no esperar metadata)
        const baseDelay = 50; // ms por carácter (velocidad legible)
        let charIndex = 0;
        
        // 🔄 Función recursiva con setTimeout (no bloquea el hilo)
        return new Promise((resolve) => {
            const typeNextChar = () => {
                if (charIndex >= text.length) {
                    this.isTyping = false;
                    resolve();
                    return;
                }
                
                // Agregar siguiente carácter
                this.dialogueText.textContent += text[charIndex];
                
                // Calcular delay para siguiente carácter
                const char = text[charIndex];
                let delay = baseDelay;
                
                // Pausa más larga en puntuación
                if (char === '.' || char === '!') {
                    delay = baseDelay * 4;
                } else if (char === ',' || char === ':') {
                    delay = baseDelay * 2;
                }
                
                charIndex++;
                setTimeout(typeNextChar, delay);
            };
            
            typeNextChar(); // Iniciar escritura
        });
    }
    
    async startDialogue() {
        // eslint-disable-next-line no-constant-condition
        while (true) {
            const currentEntry = this.script[this.currentIndex];
            
            // Escribir el texto actual con su audio
            await this.typeText(currentEntry.text, currentEntry.audio);
            
            // Pausa después de completar el párrafo
            await this.sleep(this.pauseBetweenParagraphs);
            
            // Fade out del texto actual
            this.dialogueText.classList.add('fade-out');
            await this.sleep(500);
            
            // Avanzar al siguiente párrafo
            this.currentIndex = (this.currentIndex + 1) % this.script.length;
        }
    }
    
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Crear instancia del sistema de diálogo cuando se carga la página
let dialogueSystem = null;

window.addEventListener('DOMContentLoaded', () => {
    dialogueSystem = new DialogueSystem();
});

// 🎮 Exportar para que index.js pueda iniciar el diálogo después del Start Game
window.startDialogueSystem = () => {
    if (dialogueSystem && !dialogueSystem.isTyping) {
        dialogueSystem.startDialogue();
    }
};
