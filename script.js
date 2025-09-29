
/* SignalBridge AI - Enhanced Interactive System with Optimized Performance */

class SignLanguageDetector {
    constructor() {
        // Core properties
        this.hands = null;
        this.camera = null;
        this.isDetecting = false;
        this.gestureHistory = [];
        this.currentGesture = "Ready to detect...";
        this.confidence = 0;
        this.lastGestureTime = 0;
        this.gestureStabilityThreshold = 5;
        this.stableGestureCount = 0;
        this.lastStableGesture = null;

        // Performance optimization
        this.animationFrame = null;
        this.isPageVisible = true;
        this.performanceMetrics = {
            frameCount: 0,
            lastFrameTime: performance.now()
        };

        // Initialize when DOM is ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.init());
        } else {
            this.init();
        }
    }

    async init() {
        try {
            this.initializeElements();
            this.setupEventListeners();
            this.initializeAnimations();
            this.initializeGestureLibrary();
            await this.initializeMediaPipe();

            // Initialize optimized cursor after a short delay
            setTimeout(() => {
                this.cursorManager = new OptimizedCursorManager();
                this.cursorManager.init();
            }, 500);

            this.hideLoadingScreen();
            this.startCounterAnimations();

        } catch (error) {
            console.error('Initialization error:', error);
            this.showNotification('Failed to initialize application', 'error');
        }
    }

    initializeElements() {
        // Core elements
        this.video = document.getElementById('video');
        this.canvas = document.getElementById('canvas');
        this.ctx = this.canvas?.getContext('2d');

        // Control buttons
        this.startBtn = document.getElementById('startBtn');
        this.stopBtn = document.getElementById('stopBtn');
        this.captureBtn = document.getElementById('captureBtn');

        // Result displays
        this.gestureResult = document.getElementById('gestureResult');
        this.confidenceFill = document.getElementById('confidenceFill');
        this.confidenceText = document.getElementById('confidenceText');
        this.gestureHistoryContainer = document.getElementById('gestureHistory');
        this.detectionStatus = document.getElementById('detectionStatus');

        // UI elements
        this.loadingScreen = document.getElementById('loadingScreen');
        this.navbar = document.querySelector('.navbar');
        this.scrollTopBtn = document.getElementById('scrollTop');

        console.log('✅ Elements initialized');
    }

    setupEventListeners() {
        // Detection controls
        if (this.startBtn) {
            this.startBtn.addEventListener('click', () => this.startDetection());
        }
        if (this.stopBtn) {
            this.stopBtn.addEventListener('click', () => this.stopDetection());
        }
        if (this.captureBtn) {
            this.captureBtn.addEventListener('click', () => this.captureGesture());
        }

        // Navigation and scroll
        window.addEventListener('scroll', this.throttle(this.handleScroll.bind(this), 16));
        if (this.scrollTopBtn) {
            this.scrollTopBtn.addEventListener('click', this.scrollToTop);
        }

        // Smooth scrolling
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', this.handleSmoothScroll);
        });

        // Mobile menu
        const mobileToggle = document.querySelector('.mobile-menu-toggle');
        if (mobileToggle) {
            mobileToggle.addEventListener('click', this.toggleMobileMenu);
        }

        // Enhanced button interactions
        document.querySelectorAll('.btn, .control-btn, .try-gesture-btn').forEach(btn => {
            btn.addEventListener('mouseenter', (e) => this.handleButtonHover(e.target, true));
            btn.addEventListener('mouseleave', (e) => this.handleButtonHover(e.target, false));
            btn.addEventListener('click', (e) => this.createRippleEffect(e.target, e));
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', this.handleKeyboardShortcuts.bind(this));

        // Page visibility
        document.addEventListener('visibilitychange', () => {
            this.isPageVisible = !document.hidden;
        });

        // Performance monitoring
        this.setupPerformanceMonitoring();

        console.log('✅ Event listeners configured');
    }

    initializeGestureLibrary() {
        // Filter functionality
        const filterBtns = document.querySelectorAll('.filter-btn');
        const gestureItems = document.querySelectorAll('.gesture-item');

        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => this.handleGestureFilter(btn, gestureItems));
        });

        // Try gesture buttons
        document.querySelectorAll('.try-gesture-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const gestureCard = e.target.closest('.gesture-item');
                const gestureName = gestureCard?.dataset.gesture;
                if (gestureName) {
                    this.demonstrateGesture(gestureName);
                }
            });
        });

        // Gesture card hover effects
        document.querySelectorAll('.gesture-card').forEach(card => {
            card.addEventListener('mouseenter', () => this.animateGestureCard(card, true));
            card.addEventListener('mouseleave', () => this.animateGestureCard(card, false));
        });

        console.log('✅ Gesture library initialized');
    }

    handleGestureFilter(activeBtn, gestureItems) {
        const filter = activeBtn.dataset.filter;

        // Update active button
        document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
        activeBtn.classList.add('active');

        // Animate filter transition
        this.animateFilterTransition(gestureItems, filter);
    }

    animateFilterTransition(gestureItems, filter) {
        // First, fade out all items
        gestureItems.forEach(item => {
            item.style.transition = 'all 0.3s ease';
            item.style.transform = 'scale(0.8)';
            item.style.opacity = '0';
        });

        // Then show filtered items
        setTimeout(() => {
            gestureItems.forEach(item => {
                const shouldShow = filter === 'all' || item.classList.contains(`gesture-${filter}`);

                if (shouldShow) {
                    item.classList.remove('hidden');
                    item.style.transform = 'scale(1)';
                    item.style.opacity = '1';
                } else {
                    item.classList.add('hidden');
                }
            });
        }, 300);
    }

    demonstrateGesture(gestureName) {
        const gestureMap = {
            hello: { emoji: '👋', name: 'Hello', description: 'Wave your hand side to side' },
            thanks: { emoji: '🙏', name: 'Thank You', description: 'Press palms together' },
            'thumbs-up': { emoji: '👍', name: 'Thumbs Up', description: 'Show thumbs up' },
            peace: { emoji: '✌️', name: 'Peace', description: 'Show two fingers in V shape' },
            love: { emoji: '❤️', name: 'I Love You', description: 'Show thumb, index and pinky' },
            stop: { emoji: '✋', name: 'Stop', description: 'Open palm facing camera' },
            ok: { emoji: '👌', name: 'OK', description: 'Make circle with thumb and index' },
            fist: { emoji: '✊', name: 'Fist', description: 'Close all fingers' },
            one: { emoji: '☝️', name: 'Number One', description: 'Show index finger' },
            rock: { emoji: '🤘', name: 'Rock On', description: 'Show index and pinky' },
            point: { emoji: '👉', name: 'Point', description: 'Point with index finger' },
            call: { emoji: '🤙', name: 'Call Me', description: 'Thumb and pinky extended' }
        };

        const gesture = gestureMap[gestureName];
        if (gesture) {
            this.showGestureDemonstration(gesture);
        }
    }

    showGestureDemonstration(gesture) {
        const modal = document.createElement('div');
        modal.className = 'gesture-demo-modal';
        modal.innerHTML = `
            <div class="modal-overlay"></div>
            <div class="modal-content">
                <div class="modal-header">
                    <h3>How to perform: ${gesture.name}</h3>
                    <button class="modal-close">×</button>
                </div>
                <div class="modal-body">
                    <div class="demo-gesture">${gesture.emoji}</div>
                    <p class="demo-description">${gesture.description}</p>
                    <div class="demo-tip">💡 Hold the gesture steady for 2-3 seconds for best recognition</div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Add modal styles dynamically
        const modalStyles = `
            .gesture-demo-modal {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                z-index: 10000;
                display: flex;
                align-items: center;
                justify-content: center;
                animation: modalFadeIn 0.3s ease-out;
            }
            .modal-overlay {
                position: absolute;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.8);
                backdrop-filter: blur(10px);
            }
            .modal-content {
                background: linear-gradient(135deg, rgba(26, 26, 46, 0.95) 0%, rgba(22, 33, 62, 0.95) 100%);
                border: 1px solid rgba(255, 255, 255, 0.2);
                border-radius: 24px;
                padding: 2rem;
                max-width: 400px;
                position: relative;
                z-index: 1;
                text-align: center;
                color: white;
                animation: modalSlideIn 0.3s ease-out;
            }
            .modal-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 1.5rem;
            }
            .modal-header h3 {
                font-family: 'Orbitron', monospace;
                font-size: 1.3rem;
                font-weight: 700;
                background: linear-gradient(135deg, #667eea, #764ba2);
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
                background-clip: text;
                margin: 0;
            }
            .modal-close {
                background: none;
                border: none;
                color: white;
                font-size: 2rem;
                cursor: pointer;
                opacity: 0.7;
                transition: opacity 0.3s ease;
            }
            .modal-close:hover {
                opacity: 1;
            }
            .demo-gesture {
                font-size: 4rem;
                margin: 1rem 0;
                animation: gestureFloat 2s ease-in-out infinite;
            }
            .demo-description {
                font-size: 1.1rem;
                margin: 1rem 0;
                opacity: 0.9;
            }
            .demo-tip {
                background: rgba(102, 126, 234, 0.2);
                border: 1px solid rgba(102, 126, 234, 0.3);
                border-radius: 12px;
                padding: 1rem;
                font-size: 0.9rem;
                margin-top: 1rem;
            }
            @keyframes modalFadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }
            @keyframes modalSlideIn {
                from { transform: translateY(-30px) scale(0.9); opacity: 0; }
                to { transform: translateY(0) scale(1); opacity: 1; }
            }
            @keyframes gestureFloat {
                0%, 100% { transform: translateY(0px); }
                50% { transform: translateY(-10px); }
            }
        `;

        const styleSheet = document.createElement('style');
        styleSheet.textContent = modalStyles;
        document.head.appendChild(styleSheet);

        // Close modal functionality
        const closeModal = () => {
            modal.style.animation = 'modalFadeIn 0.3s ease-out reverse';
            setTimeout(() => {
                document.body.removeChild(modal);
                document.head.removeChild(styleSheet);
            }, 300);
        };

        modal.querySelector('.modal-close').addEventListener('click', closeModal);
        modal.querySelector('.modal-overlay').addEventListener('click', closeModal);

        // Auto-close after 5 seconds
        setTimeout(closeModal, 5000);
    }

    animateGestureCard(card, isHovering) {
        const icon = card.querySelector('.gesture-icon-large');
        const particles = card.querySelectorAll('.particle');

        if (isHovering) {
            icon.style.transform = 'translateY(-5px) scale(1.1)';
            particles.forEach((particle, index) => {
                particle.style.animation = `particleFloat 2s ease-in-out infinite ${index * 0.5}s`;
            });
        } else {
            icon.style.transform = '';
            particles.forEach(particle => {
                particle.style.animation = '';
            });
        }
    }

    async initializeMediaPipe() {
        try {
            this.hands = new Hands({
                locateFile: (file) => {
                    return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
                }
            });

            this.hands.setOptions({
                maxNumHands: 2,
                modelComplexity: 1,
                minDetectionConfidence: 0.7,
                minTrackingConfidence: 0.5
            });

            this.hands.onResults((results) => {
                if (this.isPageVisible) {
                    this.onResults(results);
                }
            });

            console.log('✅ MediaPipe initialized');
        } catch (error) {
            console.error('MediaPipe initialization error:', error);
            throw error;
        }
    }

    async startDetection() {
        try {
            this.updateDetectionStatus('Starting camera...', 'loading');

            const constraints = {
                video: {
                    width: { ideal: 640 },
                    height: { ideal: 480 },
                    facingMode: 'user',
                    frameRate: { ideal: 30 }
                }
            };

            const stream = await navigator.mediaDevices.getUserMedia(constraints);
            this.video.srcObject = stream;
            this.isDetecting = true;

            this.camera = new Camera(this.video, {
                onFrame: async () => {
                    if (this.isDetecting && this.isPageVisible) {
                        await this.hands.send({ image: this.video });
                    }
                },
                width: 640,
                height: 480
            });

            await this.camera.start();

            // Update UI
            this.startBtn.disabled = true;
            this.stopBtn.disabled = false;
            this.updateDetectionStatus('Detection active', 'active');
            this.updateGestureDisplay('Show your gesture...', 0);

            this.createSuccessEffect(this.startBtn);
            console.log('✅ Detection started');

        } catch (error) {
            console.error('Error starting detection:', error);
            this.updateDetectionStatus('Camera access denied', 'error');
            this.showNotification('Could not access camera. Please check permissions.', 'error');
        }
    }

    stopDetection() {
        this.isDetecting = false;

        if (this.video.srcObject) {
            const tracks = this.video.srcObject.getTracks();
            tracks.forEach(track => track.stop());
            this.video.srcObject = null;
        }

        if (this.camera) {
            this.camera.stop();
        }

        // Reset UI
        this.startBtn.disabled = false;
        this.stopBtn.disabled = true;
        this.clearCanvas();
        this.updateDetectionStatus('Detection stopped', 'stopped');
        this.updateGestureDisplay('Ready to detect...', 0);

        this.createSuccessEffect(this.stopBtn);
        console.log('✅ Detection stopped');
    }

    onResults(results) {
        if (!this.isDetecting) return;

        this.updatePerformanceMetrics();

        this.clearCanvas();
        if (this.canvas && this.ctx) {
            this.ctx.drawImage(results.image, 0, 0, this.canvas.width, this.canvas.height);
        }

        if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
            for (const landmarks of results.multiHandLandmarks) {
                this.drawEnhancedHandLandmarks(landmarks);
            }

            const gesture = this.recognizeGesture(results.multiHandLandmarks[0]);
            this.processGestureStability(gesture);
        } else {
            this.updateGestureDisplay('No hand detected', 0);
            this.updateDetectionStatus('Show your hand', 'waiting');
            this.resetGestureStability();
        }
    }

    drawEnhancedHandLandmarks(landmarks) {
        if (!this.ctx) return;

        // Enhanced drawing with performance optimization
        const connections = [
            [0, 1], [1, 2], [2, 3], [3, 4], // Thumb
            [0, 5], [5, 6], [6, 7], [7, 8], // Index
            [0, 9], [9, 10], [10, 11], [11, 12], // Middle
            [0, 13], [13, 14], [14, 15], [15, 16], // Ring
            [0, 17], [17, 18], [18, 19], [19, 20], // Pinky
            [5, 9], [9, 13], [13, 17] // Palm
        ];

        // Draw connections
        this.ctx.strokeStyle = 'rgba(102, 126, 234, 0.8)';
        this.ctx.lineWidth = 3;
        this.ctx.lineCap = 'round';

        connections.forEach(([start, end]) => {
            const startPoint = landmarks[start];
            const endPoint = landmarks[end];

            this.ctx.beginPath();
            this.ctx.moveTo(
                startPoint.x * this.canvas.width,
                startPoint.y * this.canvas.height
            );
            this.ctx.lineTo(
                endPoint.x * this.canvas.width,
                endPoint.y * this.canvas.height
            );
            this.ctx.stroke();
        });

        // Draw landmarks
        landmarks.forEach((landmark, index) => {
            const x = landmark.x * this.canvas.width;
            const y = landmark.y * this.canvas.height;

            this.ctx.beginPath();
            this.ctx.arc(x, y, index === 0 ? 8 : 6, 0, 2 * Math.PI);

            if ([4, 8, 12, 16, 20].includes(index)) {
                this.ctx.fillStyle = '#00d4aa'; // Fingertips
            } else if (index === 0) {
                this.ctx.fillStyle = '#667eea'; // Wrist
            } else {
                this.ctx.fillStyle = '#764ba2'; // Other joints
            }

            this.ctx.fill();
        });
    }

    recognizeGesture(landmarks) {
        const fingerTips = [4, 8, 12, 16, 20];
        const fingerMCPs = [3, 6, 10, 14, 18];
        const fingersUp = [];

        // Thumb (special case for x-axis)
        fingersUp.push(landmarks[4].x > landmarks[3].x ? 1 : 0);

        // Other fingers (y-axis)
        for (let i = 1; i < 5; i++) {
            fingersUp.push(landmarks[fingerTips[i]].y < landmarks[fingerMCPs[i]].y ? 1 : 0);
        }

        return this.classifyGesture(fingersUp, landmarks);
    }

    classifyGesture(fingersUp, landmarks) {
        const pattern = fingersUp.join('');

        const gestureDatabase = {
            '00000': { name: 'Fist', confidence: 0.95 },
            '11111': { name: 'Hello', confidence: 0.92 },
            '10000': { name: 'Thumbs Up', confidence: 0.90 },
            '01100': { name: 'Peace', confidence: 0.88 },
            '01000': { name: 'Point', confidence: 0.85 },
            '10001': { name: 'I Love You', confidence: 0.87 },
            '01010': { name: 'Rock On', confidence: 0.83 }
        };

        // Special gesture detection
        if (this.detectOKGesture(landmarks)) {
            return { name: 'OK', confidence: 0.89 };
        }

        if (pattern === '11111' && this.detectStopGesture(landmarks)) {
            return { name: 'Stop', confidence: 0.91 };
        }

        return gestureDatabase[pattern] || { name: 'Unknown', confidence: 0.3 };
    }

    detectOKGesture(landmarks) {
        const thumbTip = landmarks[4];
        const indexTip = landmarks[8];
        const distance = Math.sqrt(
            Math.pow(thumbTip.x - indexTip.x, 2) + 
            Math.pow(thumbTip.y - indexTip.y, 2)
        );
        return distance < 0.06;
    }

    detectStopGesture(landmarks) {
        const wrist = landmarks[0];
        const middleFinger = landmarks[12];
        return middleFinger.z < wrist.z; // Palm facing forward
    }

    processGestureStability(gesture) {
        if (this.lastStableGesture === gesture.name) {
            this.stableGestureCount++;
        } else {
            this.stableGestureCount = 1;
            this.lastStableGesture = gesture.name;
        }

        if (this.stableGestureCount >= this.gestureStabilityThreshold) {
            this.updateGestureDisplay(gesture.name, gesture.confidence);
            this.updateDetectionStatus(`Detected: ${gesture.name}`, 'detected');

            // Update cursor based on confidence
            if (this.cursorManager) {
                this.cursorManager.updateConfidenceState(gesture.confidence);
            }
        } else {
            this.updateDetectionStatus('Analyzing...', 'analyzing');
        }
    }

    resetGestureStability() {
        this.stableGestureCount = 0;
        this.lastStableGesture = null;
    }

    updateGestureDisplay(gestureName, confidence) {
        this.currentGesture = gestureName;
        this.confidence = confidence;

        const gestureIcon = this.gestureResult?.querySelector('.gesture-icon');
        const gestureText = this.gestureResult?.querySelector('.gesture-text');
        const confidenceScore = this.gestureResult?.querySelector('.confidence-score');

        if (gestureText) gestureText.textContent = gestureName;
        if (confidenceScore) {
            confidenceScore.textContent = `Confidence: ${(confidence * 100).toFixed(1)}%`;
        }

        // Emoji mapping
        const gestureEmojis = {
            'Hello': '👋', 'Thumbs Up': '👍', 'Peace': '✌️', 'I Love You': '❤️',
            'Stop': '✋', 'OK': '👌', 'Fist': '✊', 'Point': '👉', 'Rock On': '🤘'
        };

        if (gestureIcon) {
            gestureIcon.textContent = gestureEmojis[gestureName] || '🤚';
            // Animate icon
            gestureIcon.style.transform = 'scale(1.2)';
            setTimeout(() => {
                gestureIcon.style.transform = '';
            }, 200);
        }

        this.updateConfidenceMeter(confidence);
    }

    updateConfidenceMeter(confidence) {
        const percentage = Math.round(confidence * 100);

        if (this.confidenceFill) {
            this.confidenceFill.style.width = `${percentage}%`;

            // Dynamic color based on confidence
            if (percentage >= 80) {
                this.confidenceFill.style.background = 'linear-gradient(135deg, #4facfe, #00d4aa)';
            } else if (percentage >= 60) {
                this.confidenceFill.style.background = 'linear-gradient(135deg, #f093fb, #f5576c)';
            } else {
                this.confidenceFill.style.background = 'linear-gradient(135deg, #f5576c, #ff6b9d)';
            }
        }

        if (this.confidenceText) {
            this.confidenceText.textContent = `${percentage}%`;
        }
    }

    updateDetectionStatus(status, type) {
        const statusElement = this.detectionStatus?.querySelector('span');
        const indicator = this.detectionStatus?.querySelector('.status-indicator');

        if (statusElement) statusElement.textContent = status;

        if (indicator) {
            // Remove all status classes
            indicator.className = 'status-indicator';

            // Add appropriate status class
            const statusColors = {
                'active': '#4facfe',
                'detected': '#00d4aa',
                'analyzing': '#f093fb',
                'waiting': '#f5576c',
                'error': '#ff6b9d',
                'loading': '#667eea',
                'stopped': '#764ba2'
            };

            indicator.style.backgroundColor = statusColors[type] || '#667eea';
        }
    }

    captureGesture() {
        if (this.currentGesture && this.currentGesture !== 'Ready to detect...' && this.confidence > 0.5) {
            const gestureItem = {
                name: this.currentGesture,
                confidence: this.confidence,
                timestamp: new Date().toLocaleTimeString(),
                id: Date.now()
            };

            this.gestureHistory.unshift(gestureItem);
            if (this.gestureHistory.length > 10) {
                this.gestureHistory.pop();
            }

            this.updateGestureHistory();
            this.showNotification('Gesture captured successfully!', 'success');
            this.createSuccessEffect(this.captureBtn);
        } else {
            this.showNotification('No reliable gesture detected', 'warning');
        }
    }

    updateGestureHistory() {
        if (!this.gestureHistoryContainer) return;

        if (this.gestureHistory.length === 0) {
            this.gestureHistoryContainer.innerHTML = `
                <div class="history-empty">
                    <div class="empty-animation">
                        <div class="empty-icon">🤚</div>
                        <div class="empty-rings">
                            <div class="ring"></div>
                            <div class="ring"></div>
                        </div>
                    </div>
                    <p>Your gestures will appear here</p>
                </div>
            `;
            return;
        }

        const historyHTML = this.gestureHistory.map((item, index) => `
            <div class="history-item" style="animation: slideInHistory 0.5s ease-out ${index * 0.1}s both">
                <div class="history-gesture">${this.getGestureEmoji(item.name)}</div>
                <div class="history-details">
                    <div class="history-name">${item.name}</div>
                    <div class="history-meta">${(item.confidence * 100).toFixed(1)}% • ${item.timestamp}</div>
                </div>
                <button class="history-remove" onclick="detector.removeHistoryItem(${item.id})">×</button>
            </div>
        `).join('');

        this.gestureHistoryContainer.innerHTML = historyHTML;
    }

    getGestureEmoji(gestureName) {
        const emojis = {
            'Hello': '👋', 'Thumbs Up': '👍', 'Peace': '✌️', 'I Love You': '❤️',
            'Stop': '✋', 'OK': '👌', 'Fist': '✊', 'Point': '👉', 'Rock On': '🤘'
        };
        return emojis[gestureName] || '🤚';
    }

    removeHistoryItem(id) {
        this.gestureHistory = this.gestureHistory.filter(item => item.id !== id);
        this.updateGestureHistory();
    }

    clearCanvas() {
        if (this.ctx && this.canvas) {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        }
    }

    // UI Enhancement Methods
    handleButtonHover(button, isHovering) {
        if (isHovering) {
            button.style.transform = 'translateY(-3px) scale(1.02)';
            if (this.cursorManager) {
                this.cursorManager.setHoverState(true);
            }
        } else {
            button.style.transform = '';
            if (this.cursorManager) {
                this.cursorManager.setHoverState(false);
            }
        }
    }

    createRippleEffect(element, event) {
        const rect = element.getBoundingClientRect();
        const ripple = document.createElement('div');

        ripple.style.cssText = `
            position: absolute;
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.6);
            pointer-events: none;
            transform: translate(-50%, -50%) scale(0);
            animation: rippleEffect 0.6s linear;
            left: ${event.clientX - rect.left}px;
            top: ${event.clientY - rect.top}px;
            width: 20px;
            height: 20px;
        `;

        element.style.position = 'relative';
        element.appendChild(ripple);

        setTimeout(() => ripple.remove(), 600);
    }

    createSuccessEffect(element) {
        const rect = element.getBoundingClientRect();
        const particles = [];

        for (let i = 0; i < 8; i++) {
            const particle = document.createElement('div');
            particle.style.cssText = `
                position: fixed;
                width: 6px;
                height: 6px;
                background: linear-gradient(45deg, #4facfe, #00d4aa);
                border-radius: 50%;
                pointer-events: none;
                z-index: 10000;
                left: ${rect.left + rect.width / 2}px;
                top: ${rect.top + rect.height / 2}px;
                animation: successParticle 1s ease-out forwards;
                animation-delay: ${i * 0.1}s;
            `;

            const angle = (360 / 8) * i;
            particle.style.setProperty('--angle', `${angle}deg`);

            document.body.appendChild(particle);
            particles.push(particle);
        }

        setTimeout(() => {
            particles.forEach(p => p.remove());
        }, 1000);
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        const colors = {
            success: '#4facfe',
            error: '#ff6b9d',
            warning: '#f093fb',
            info: '#667eea'
        };

        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${colors[type]};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 12px;
            font-weight: 500;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
            z-index: 10000;
            animation: notificationSlide 0.3s ease-out;
            max-width: 300px;
        `;

        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'notificationSlide 0.3s ease-out reverse';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    // Navigation and Scroll Methods
    handleScroll() {
        const scrolled = window.scrollY > 50;

        if (this.navbar) {
            this.navbar.classList.toggle('scrolled', scrolled);
        }

        if (this.scrollTopBtn) {
            this.scrollTopBtn.classList.toggle('visible', window.scrollY > 300);
        }
    }

    scrollToTop() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }

    handleSmoothScroll(e) {
        e.preventDefault();
        const targetId = e.currentTarget.getAttribute('href');
        const target = document.querySelector(targetId);

        if (target) {
            const offsetTop = target.offsetTop - 80;
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    }

    toggleMobileMenu() {
        const toggle = document.querySelector('.mobile-menu-toggle');
        const navLinks = document.querySelector('.nav-links');

        if (toggle && navLinks) {
            toggle.classList.toggle('active');
            navLinks.classList.toggle('active');
        }
    }

    handleKeyboardShortcuts(e) {
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

        switch (e.code) {
            case 'Space':
                e.preventDefault();
                if (this.isDetecting) {
                    this.stopDetection();
                } else {
                    this.startDetection();
                }
                break;
            case 'KeyC':
                e.preventDefault();
                this.captureGesture();
                break;
        }
    }

    // Animation and Performance Methods
    startCounterAnimations() {
        document.querySelectorAll('[data-count]').forEach(counter => {
            this.animateCounter(counter);
        });
    }

    animateCounter(element) {
        const target = parseFloat(element.dataset.count);
        const duration = 2000;
        const start = performance.now();

        const updateCounter = (currentTime) => {
            const elapsed = currentTime - start;
            const progress = Math.min(elapsed / duration, 1);
            const easeOut = 1 - Math.pow(1 - progress, 3);
            const current = target * easeOut;

            if (target % 1 === 0) {
                element.textContent = Math.floor(current);
            } else {
                element.textContent = current.toFixed(1);
            }

            if (progress < 1) {
                requestAnimationFrame(updateCounter);
            }
        };

        requestAnimationFrame(updateCounter);
    }

    initializeAnimations() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -100px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.animationPlayState = 'running';
                }
            });
        }, observerOptions);

        document.querySelectorAll('.animate-slide-up').forEach(el => {
            observer.observe(el);
        });
    }

    setupPerformanceMonitoring() {
        setInterval(() => {
            if (this.isDetecting) {
                this.updatePerformanceMetrics();
            }
        }, 1000);
    }

    updatePerformanceMetrics() {
        const now = performance.now();
        this.performanceMetrics.frameCount++;

        if (now - this.performanceMetrics.lastFrameTime >= 1000) {
            const fps = this.performanceMetrics.frameCount;
            this.performanceMetrics.frameCount = 0;
            this.performanceMetrics.lastFrameTime = now;

            if (fps < 20) {
                console.warn('Low FPS detected:', fps);
            }
        }
    }

    hideLoadingScreen() {
        if (this.loadingScreen) {
            setTimeout(() => {
                this.loadingScreen.classList.add('hidden');
                setTimeout(() => {
                    this.loadingScreen.style.display = 'none';
                }, 500);
            }, 1000);
        }
    }

    throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        }
    }
}

// Optimized Cursor Manager for smooth performance
class OptimizedCursorManager {
    constructor() {
        this.cursor = null;
        this.cursorInner = null;
        this.cursorOuter = null;
        this.mouseX = 0;
        this.mouseY = 0;
        this.currentX = 0;
        this.currentY = 0;
        this.isHovering = false;
        this.confidence = 0;
        this.animationId = null;

        // Performance optimization
        this.lastFrameTime = 0;
        this.targetFPS = 60;
        this.frameInterval = 1000 / this.targetFPS;
    }

    init() {
        if (this.isMobile()) return;

        this.createCursorElements();
        this.bindEvents();
        this.startAnimation();
    }

    isMobile() {
        return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || 
               window.innerWidth < 768;
    }

    createCursorElements() {
        this.cursor = document.getElementById('customCursor');
        if (!this.cursor) return;

        this.cursorInner = this.cursor.querySelector('.cursor-inner');
        this.cursorOuter = this.cursor.querySelector('.cursor-outer');

        // Hide default cursor
        document.body.style.cursor = 'none';
    }

    bindEvents() {
        // Use passive listeners for better performance
        document.addEventListener('mousemove', (e) => {
            this.mouseX = e.clientX;
            this.mouseY = e.clientY;
        }, { passive: true });

        // Hover states with throttling
        let hoverTimeout;
        document.addEventListener('mouseenter', (e) => {
            if (this.isInteractiveElement(e.target)) {
                clearTimeout(hoverTimeout);
                hoverTimeout = setTimeout(() => this.setHoverState(true), 16);
            }
        }, true);

        document.addEventListener('mouseleave', (e) => {
            if (this.isInteractiveElement(e.target)) {
                clearTimeout(hoverTimeout);
                hoverTimeout = setTimeout(() => this.setHoverState(false), 16);
            }
        }, true);

        // Click effects
        document.addEventListener('mousedown', () => {
            if (this.cursor) {
                this.cursor.style.transform = 'scale(0.9)';
                document.body.classList.add('cursor-click');
            }
        });

        document.addEventListener('mouseup', () => {
            if (this.cursor) {
                this.cursor.style.transform = '';
                document.body.classList.remove('cursor-click');
            }
        });
    }

    isInteractiveElement(element) {
        return element.matches('a, button, [role="button"], .btn, input, textarea, select, .gesture-card, .filter-btn');
    }

    setHoverState(hovering) {
        if (this.isHovering === hovering) return;

        this.isHovering = hovering;
        document.body.classList.toggle('cursor-hover', hovering);
    }

    updateConfidenceState(confidence) {
        this.confidence = confidence;
    }

    startAnimation() {
        const animate = (currentTime) => {
            // Throttle to target FPS for performance
            if (currentTime - this.lastFrameTime >= this.frameInterval) {
                this.updateCursorPosition();
                this.lastFrameTime = currentTime;
            }

            this.animationId = requestAnimationFrame(animate);
        };

        animate(performance.now());
    }

    updateCursorPosition() {
        if (!this.cursor) return;

        // Smooth interpolation for natural movement
        const lerp = 0.15;
        this.currentX += (this.mouseX - this.currentX) * lerp;
        this.currentY += (this.mouseY - this.currentY) * lerp;

        // Use transform3d for hardware acceleration
        this.cursor.style.transform = `translate3d(${this.currentX}px, ${this.currentY}px, 0)`;

        // Update cursor appearance based on confidence
        if (this.confidence > 0 && this.cursorInner) {
            const hue = this.confidence < 0.5 ? 0 : this.confidence < 0.8 ? 120 : 200;
            const saturation = 70 + (this.confidence * 30);
            const lightness = 50 + (this.confidence * 20);

            this.cursorInner.style.background = `hsl(${hue}, ${saturation}%, ${lightness}%)`;
        }
    }

    destroy() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        document.body.style.cursor = '';
        document.body.classList.remove('cursor-hover', 'cursor-click');
    }
}

// Global detector instance
let detector;

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    detector = new SignLanguageDetector();
});

// Dynamic CSS for animations
const dynamicStyles = document.createElement('style');
dynamicStyles.textContent = `
    @keyframes slideInHistory {
        from {
            opacity: 0;
            transform: translateX(-20px);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }

    @keyframes rippleEffect {
        to {
            transform: translate(-50%, -50%) scale(4);
            opacity: 0;
        }
    }

    @keyframes successParticle {
        to {
            transform: translate(-50%, -50%) 
                      translateX(calc(cos(var(--angle)) * 50px))
                      translateY(calc(sin(var(--angle)) * 50px))
                      scale(0);
            opacity: 0;
        }
    }

    @keyframes notificationSlide {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    .history-item {
        display: flex;
        align-items: center;
        gap: 1rem;
        padding: 1rem;
        background: rgba(255, 255, 255, 0.05);
        border-radius: 12px;
        margin-bottom: 0.5rem;
        transition: all 0.3s ease;
    }

    .history-item:hover {
        background: rgba(255, 255, 255, 0.1);
        transform: translateX(5px);
    }

    .history-gesture {
        font-size: 1.5rem;
        flex-shrink: 0;
    }

    .history-details {
        flex-grow: 1;
    }

    .history-name {
        font-weight: 600;
        font-size: 0.9rem;
    }

    .history-meta {
        font-size: 0.8rem;
        opacity: 0.7;
    }

    .history-remove {
        background: rgba(255, 107, 157, 0.2);
        border: 1px solid rgba(255, 107, 157, 0.3);
        color: #ff6b9d;
        width: 30px;
        height: 30px;
        border-radius: 50%;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.2rem;
        transition: all 0.3s ease;
    }

    .history-remove:hover {
        background: rgba(255, 107, 157, 0.3);
        transform: scale(1.1);
    }
`;

document.head.appendChild(dynamicStyles);

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    if (detector) {
        detector.stopDetection();
    }
});



// Simple Voice Commands - Minimal Addition
window.addEventListener('DOMContentLoaded', function() {
    // Prevent multiple initialization
    if (window.voiceSystemLoaded) return;
    window.voiceSystemLoaded = true;

    console.log('Initializing voice system...');

    const voiceSystem = {
        synth: window.speechSynthesis,
        enabled: false,
        voices: [],

        init() {
            this.loadVoices();
            this.createButton();
            console.log('Voice system ready');
        },

        loadVoices() {
            this.voices = this.synth.getVoices();
            if (this.voices.length === 0) {
                setTimeout(() => this.loadVoices(), 100);
            }
        },

        createButton() {
            // Find a good place to add the button
            const controlPanel = document.querySelector('.control-panel, .detection-controls, .controls');
            if (controlPanel) {
                const btn = document.createElement('button');
                btn.id = 'voiceBtn';
                btn.innerHTML = '<span>🔇 Voice OFF</span>';
                btn.className = 'control-btn voice-btn';
                btn.style.cssText = `
                    margin: 8px;
                    padding: 10px 20px;
                    background: linear-gradient(135deg, #f5576c, #f093fb);
                    border: 2px solid rgba(245, 87, 108, 0.5);
                    color: white;
                    border-radius: 20px;
                    cursor: pointer;
                    font-weight: 600;
                    transition: all 0.3s ease;
                `;

                btn.onclick = () => this.toggle();
                controlPanel.appendChild(btn);
                console.log('Voice button added');
            }
        },

        toggle() {
            this.enabled = !this.enabled;
            const btn = document.getElementById('voiceBtn');
            if (this.enabled) {
                btn.innerHTML = '<span>🔊 Voice ON</span>';
                btn.style.background = 'linear-gradient(135deg, #4facfe, #00d4aa)';
                btn.style.borderColor = 'rgba(79, 172, 254, 0.7)';
                this.speak('Voice enabled');
            } else {
                btn.innerHTML = '<span>🔇 Voice OFF</span>';
                btn.style.background = 'linear-gradient(135deg, #f5576c, #f093fb)';
                btn.style.borderColor = 'rgba(245, 87, 108, 0.5)';
            }
            console.log('Voice toggled:', this.enabled);
        },

        speak(text) {
            if (!this.enabled || !text) return;

            const utterance = new SpeechSynthesisUtterance(text);
            if (this.voices.length > 0) {
                utterance.voice = this.voices.find(v => v.lang.startsWith('en')) || this.voices[0];
            }
            utterance.rate = 0.9;
            utterance.volume = 0.8;

            this.synth.speak(utterance);
        }
    };

    // Initialize voice system
    voiceSystem.init();
    window.voiceSystem = voiceSystem;

    // Hook into gesture detection if it exists
    setTimeout(() => {
        // Try to find gesture update functions and hook into them
        const originalUpdateDisplay = window.updateGestureDisplay;
        if (originalUpdateDisplay) {
            window.updateGestureDisplay = function(gesture, confidence) {
                originalUpdateDisplay.call(this, gesture, confidence);
                if (window.voiceSystem && confidence > 0.7) {
                    window.voiceSystem.speak(gesture);
                }
            };
        }

        // Alternative: hook into any SignLanguageDetector instances
        if (window.detector && window.detector.updateGestureDisplay) {
            const original = window.detector.updateGestureDisplay;
            window.detector.updateGestureDisplay = function(gesture, confidence) {
                original.call(this, gesture, confidence);
                if (window.voiceSystem && confidence > 0.7) {
                    window.voiceSystem.speak(gesture);
                }
            };
        }
    }, 2000);
});

// Simple keyboard shortcut
document.addEventListener('keydown', function(e) {
    if (e.ctrlKey && e.key === 'v' && window.voiceSystem) {
        e.preventDefault();
        window.voiceSystem.toggle();
    }
});




// Simple AI Chatbot - Minimal Addition
window.addEventListener('DOMContentLoaded', function() {
    // Prevent multiple initialization
    if (window.chatBotLoaded) return;
    window.chatBotLoaded = true;

    console.log('Initializing chatbot...');

    const chatBot = {
        isOpen: false,

        init() {
            this.createInterface();
            console.log('Chatbot ready');
        },

        createInterface() {
            const chatHTML = `
                <div id="chatContainer" style="position: fixed; bottom: 20px; right: 20px; z-index: 9999;">
                    <button id="chatToggle" style="
                        width: 60px; 
                        height: 60px; 
                        border-radius: 50%; 
                        background: linear-gradient(135deg, #667eea, #764ba2); 
                        border: none; 
                        color: white; 
                        font-size: 24px; 
                        cursor: pointer;
                        box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
                        transition: all 0.3s ease;
                    ">🤖</button>

                    <div id="chatWindow" style="
                        position: absolute;
                        bottom: 70px;
                        right: 0;
                        width: 300px;
                        height: 400px;
                        background: linear-gradient(135deg, rgba(26, 26, 46, 0.95), rgba(22, 33, 62, 0.95));
                        backdrop-filter: blur(20px);
                        border: 1px solid rgba(255, 255, 255, 0.2);
                        border-radius: 15px;
                        transform: scale(0.8) translateY(20px);
                        opacity: 0;
                        visibility: hidden;
                        transition: all 0.3s ease;
                        display: flex;
                        flex-direction: column;
                    ">
                        <div style="padding: 15px; border-bottom: 1px solid rgba(255, 255, 255, 0.1); color: white; font-weight: 600; display: flex; justify-content: space-between; align-items: center;">
                            <span>🤖 AI Assistant</span>
                            <button id="chatClose" style="background: none; border: none; color: white; font-size: 20px; cursor: pointer;">×</button>
                        </div>

                        <div id="chatMessages" style="flex: 1; padding: 15px; overflow-y: auto; color: white; font-size: 14px; line-height: 1.4;">
                            <div style="background: rgba(255, 255, 255, 0.05); padding: 10px; border-radius: 10px; margin-bottom: 10px;">
                                Hello! 👋 I can help you with:
                                <br><br>
                                • How to make gestures<br>
                                • Voice command help<br>
                                • Camera troubleshooting<br>
                                <br>
                                Try asking: "How do I make the Hello gesture?"
                            </div>
                        </div>

                        <div style="padding: 15px; border-top: 1px solid rgba(255, 255, 255, 0.1); display: flex; gap: 8px;">
                            <input id="chatInput" type="text" placeholder="Ask me anything..." style="
                                flex: 1;
                                background: rgba(255, 255, 255, 0.05);
                                border: 1px solid rgba(255, 255, 255, 0.1);
                                color: white;
                                padding: 8px 12px;
                                border-radius: 8px;
                                outline: none;
                                font-size: 14px;
                            " maxlength="100">
                            <button id="chatSend" style="
                                background: linear-gradient(135deg, #667eea, #764ba2);
                                border: none;
                                color: white;
                                padding: 8px 12px;
                                border-radius: 8px;
                                cursor: pointer;
                                font-size: 14px;
                            ">📤</button>
                        </div>
                    </div>
                </div>
            `;

            document.body.insertAdjacentHTML('beforeend', chatHTML);
            this.setupEvents();
        },

        setupEvents() {
            document.getElementById('chatToggle').onclick = () => this.toggle();
            document.getElementById('chatClose').onclick = () => this.close();
            document.getElementById('chatSend').onclick = () => this.sendMessage();
            document.getElementById('chatInput').onkeypress = (e) => {
                if (e.key === 'Enter') this.sendMessage();
            };
        },

        toggle() {
            this.isOpen = !this.isOpen;
            const window = document.getElementById('chatWindow');
            if (this.isOpen) {
                window.style.transform = 'scale(1) translateY(0)';
                window.style.opacity = '1';
                window.style.visibility = 'visible';
                document.getElementById('chatInput').focus();
            } else {
                window.style.transform = 'scale(0.8) translateY(20px)';
                window.style.opacity = '0';
                window.style.visibility = 'hidden';
            }
        },

        close() {
            this.isOpen = false;
            const window = document.getElementById('chatWindow');
            window.style.transform = 'scale(0.8) translateY(20px)';
            window.style.opacity = '0';
            window.style.visibility = 'hidden';
        },

        sendMessage() {
            const input = document.getElementById('chatInput');
            const message = input.value.trim();
            if (!message) return;

            this.addMessage(message, 'user');
            input.value = '';

            setTimeout(() => {
                const response = this.getResponse(message);
                this.addMessage(response, 'bot');
            }, 500);
        },

        addMessage(text, sender) {
            const container = document.getElementById('chatMessages');
            const div = document.createElement('div');
            div.style.cssText = `
                background: ${sender === 'user' ? 'linear-gradient(135deg, #667eea, #764ba2)' : 'rgba(255, 255, 255, 0.05)'};
                padding: 8px 12px;
                border-radius: 10px;
                margin-bottom: 8px;
                font-size: 13px;
                ${sender === 'user' ? 'margin-left: 20px;' : 'margin-right: 20px;'}
            `;
            div.textContent = text;
            container.appendChild(div);
            container.scrollTop = container.scrollHeight;
        },

        getResponse(message) {
            const msg = message.toLowerCase();

            if (msg.includes('hello') || msg.includes('gesture')) {
                return "To make the Hello gesture: Wave your hand side to side naturally. Keep good lighting and hold steady for 2-3 seconds!";
            }

            if (msg.includes('voice') || msg.includes('speak')) {
                return "Voice commands: Click the Voice button or press Ctrl+V. Make sure your audio isn't muted and try Chrome browser for best results!";
            }

            if (msg.includes('camera') || msg.includes('not working')) {
                return "Camera issues: Allow permissions in browser, close other video apps (Zoom, Teams), refresh page. Good lighting helps detection!";
            }

            return "I can help with: gesture techniques, voice commands (Ctrl+V), camera troubleshooting. Try asking 'How to make Hello gesture?' or 'Voice not working'.";
        }
    };

    // Initialize chatbot
    chatBot.init();
    window.chatBot = chatBot;

    // Keyboard shortcut
    document.addEventListener('keydown', function(e) {
        if (e.ctrlKey && e.key === 'h' && window.chatBot) {
            e.preventDefault();
            window.chatBot.toggle();
        }
    });
});
