/**
 * Snake Vocabulary Game
 * Core game logic: snake moves, collects letters in sequence to spell words
 */

(function() {
    'use strict';

    // ===== 游戏配置 =====
    const CONFIG = {
        GRID_SIZE: 20,        // 网格大小 (20x20)
        CELL_SIZE: 0,         // 动态计算
        GAME_SPEED: 150,      // 初始移动间隔 (ms)
        SPEED_DECREASE: 5,    // 每吃一个字母速度增加
        MIN_SPEED: 80,        // 最快速度
        WORDS_PER_SESSION: 10 // 每局单词数
    };

    // ===== 游戏状态 =====
    const state = {
        // 蛇相关
        snake: [],
        direction: { x: 1, y: 0 },  // 当前移动方向
        nextDirection: { x: 1, y: 0 }, // 下一帧方向 (防止180度转向)

        // 游戏控制
        isPlaying: false,
        isPaused: false,
        lastMoveTime: 0,
        gameSpeed: CONFIG.GAME_SPEED,

        // 单词相关
        words: [],           // 当前会话的单词列表
        currentWordIndex: 0, // 当前单词索引
        currentLetterIndex: 0, // 当前需要收集的字母索引
        targetLetter: null,  // 目标字母位置

        // 得分
        score: 0,
        combo: 0,
        wordsCompleted: 0,

        // 输入
        inputQueue: []     // 输入缓冲
    };

    // ===== DOM 元素 =====
    const canvas = document.getElementById('game-canvas');
    const ctx = canvas.getContext('2d');
    const overlay = document.getElementById('overlay');
    const overlayTitle = document.getElementById('overlay-title');
    const overlayMessage = document.getElementById('overlay-message');
    const startBtn = document.getElementById('start-btn');
    const targetWordEl = document.getElementById('target-word');
    const wordMeaningEl = document.getElementById('word-meaning');
    const progressEl = document.getElementById('progress');
    const scoreEl = document.getElementById('score');
    const comboEl = document.getElementById('combo');

    // ===== 初始化 =====
    function init() {
        // 计算画布大小 (适配屏幕)
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        // 初始化单词
        state.words = VocabularyUtils.getRandomWords(CONFIG.WORDS_PER_SESSION);
        updateWordDisplay();

        // 事件绑定
        bindEvents();

        // 初始渲染
        render();
    }

    // ===== 画布大小计算 =====
    function resizeCanvas() {
        const wrapper = canvas.parentElement;
        const availableWidth = wrapper.clientWidth - 20;
        const availableHeight = wrapper.clientHeight - 20;

        // 取较小值保持正方形
        const size = Math.min(availableWidth, availableHeight, 400);

        canvas.width = size;
        canvas.height = size;
        CONFIG.CELL_SIZE = size / CONFIG.GRID_SIZE;

        // 重新渲染
        if (!state.isPlaying) {
            render();
        }
    }

    // ===== 事件绑定 =====
    function bindEvents() {
        // 键盘控制
        document.addEventListener('keydown', handleKeydown);

        // 触摸/鼠标控制
        document.querySelectorAll('.d-btn').forEach(btn => {
            btn.addEventListener('touchstart', handleTouch, { passive: false });
            btn.addEventListener('mousedown', handleTouch);
        });

        // 开始按钮
        startBtn.addEventListener('click', startGame);
    }

    // ===== 键盘输入处理 =====
    function handleKeydown(e) {
        if (!state.isPlaying) return;

        switch(e.key) {
            case 'ArrowUp':
            case 'w':
            case 'W':
                e.preventDefault();
                queueDirection(0, -1);
                break;
            case 'ArrowDown':
            case 's':
            case 'S':
                e.preventDefault();
                queueDirection(0, 1);
                break;
            case 'ArrowLeft':
            case 'a':
            case 'A':
                e.preventDefault();
                queueDirection(-1, 0);
                break;
            case 'ArrowRight':
            case 'd':
            case 'D':
                e.preventDefault();
                queueDirection(1, 0);
                break;
            case ' ':
                e.preventDefault();
                togglePause();
                break;
        }
    }

    // ===== 触摸输入处理 =====
    function handleTouch(e) {
        e.preventDefault();
        if (!state.isPlaying) return;

        const dir = e.currentTarget.dataset.dir;
        switch(dir) {
            case 'up': queueDirection(0, -1); break;
            case 'down': queueDirection(0, 1); break;
            case 'left': queueDirection(-1, 0); break;
            case 'right': queueDirection(1, 0); break;
        }
    }

    // ===== 方向队列 (防止快速连按导致撞墙) =====
    function queueDirection(x, y) {
        // 防止180度转向 (不能直接反向)
        if (x === -state.direction.x && y === -state.direction.y) {
            return;
        }
        state.nextDirection = { x, y };
    }

    // ===== 开始游戏 =====
    function startGame() {
        // 重置状态
        state.snake = [
            { x: 5, y: 10 },
            { x: 4, y: 10 },
            { x: 3, y: 10 }
        ];
        state.direction = { x: 1, y: 0 };
        state.nextDirection = { x: 1, y: 0 };
        state.isPlaying = true;
        state.isPaused = false;
        state.lastMoveTime = 0;
        state.gameSpeed = CONFIG.GAME_SPEED;
        state.score = 0;
        state.combo = 0;
        state.wordsCompleted = 0;
        state.currentWordIndex = 0;
        state.currentLetterIndex = 0;
        state.words = VocabularyUtils.getRandomWords(CONFIG.WORDS_PER_SESSION);

        // 生成第一个目标字母
        spawnTargetLetter();

        // 隐藏遮罩
        overlay.classList.add('hidden');

        // 更新显示
        updateWordDisplay();
        updateScore();

        // 启动游戏循环
        requestAnimationFrame(gameLoop);
    }

    // ===== 游戏循环 =====
    function gameLoop(timestamp) {
        if (!state.isPlaying) return;

        // 暂停检查
        if (state.isPaused) {
            requestAnimationFrame(gameLoop);
            return;
        }

        // 移动控制 (基于时间)
        if (timestamp - state.lastMoveTime >= state.gameSpeed) {
            moveSnake();
            state.lastMoveTime = timestamp;
        }

        // 渲染
        render();

        requestAnimationFrame(gameLoop);
    }

    // ===== 移动蛇 =====
    function moveSnake() {
        // 应用下一个方向
        state.direction = { ...state.nextDirection };

        // 计算新头部位置
        const head = state.snake[0];
        const newHead = {
            x: head.x + state.direction.x,
            y: head.y + state.direction.y
        };

        // 碰撞检测: 墙壁
        if (newHead.x < 0 || newHead.x >= CONFIG.GRID_SIZE ||
            newHead.y < 0 || newHead.y >= CONFIG.GRID_SIZE) {
            gameOver();
            return;
        }

        // 碰撞检测: 自身
        if (state.snake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
            gameOver();
            return;
        }

        // 移动: 新头部
        state.snake.unshift(newHead);

        // 检查是否吃到目标字母
        if (state.targetLetter &&
            newHead.x === state.targetLetter.x &&
            newHead.y === state.targetLetter.y) {
            // 吃到正确字母
            collectLetter();
        } else {
            // 没有吃到, 移除尾部
            state.snake.pop();
        }
    }

    // ===== 收集字母 =====
    function collectLetter() {
        const currentWord = state.words[state.currentWordIndex];
        const letters = VocabularyUtils.getLetters(currentWord.word);

        // 增加连击
        state.combo++;
        state.score += 10 * state.combo;

        // 播放音效 (如果支持)
        playSound('collect');

        // 进入下一个字母
        state.currentLetterIndex++;

        // 检查是否完成当前单词
        if (state.currentLetterIndex >= letters.length) {
            wordComplete();
        } else {
            // 生成下一个目标字母
            spawnTargetLetter();
        }

        // 加速 (每吃一个字母)
        state.gameSpeed = Math.max(CONFIG.MIN_SPEED, state.gameSpeed - CONFIG.SPEED_DECREASE);

        updateWordDisplay();
        updateScore();
    }

    // ===== 单词完成 =====
    function wordComplete() {
        state.wordsCompleted++;
        state.score += 50; // 单词完成奖励
        state.combo = 0; // 重置连击 (新单词)

        // 播放音效
        playSound('complete');

        // 检查是否完成所有单词
        if (state.wordsCompleted >= CONFIG.WORDS_PER_SESSION) {
            gameComplete();
            return;
        }

        // 下一个单词
        state.currentWordIndex++;
        state.currentLetterIndex = 0;

        // 重置速度 (稍微保留一些加速)
        state.gameSpeed = Math.max(CONFIG.GAME_SPEED - 20, CONFIG.MIN_SPEED);

        // 生成第一个目标字母
        spawnTargetLetter();

        // 显示完成动画
        showWordCompleteAnimation();
    }

    // ===== 生成目标字母 =====
    function spawnTargetLetter() {
        const currentWord = state.words[state.currentWordIndex];
        const letters = VocabularyUtils.getLetters(currentWord.word);
        const targetChar = letters[state.currentLetterIndex];

        // 随机位置 (避开蛇身)
        let x, y;
        do {
            x = Math.floor(Math.random() * CONFIG.GRID_SIZE);
            y = Math.floor(Math.random() * CONFIG.GRID_SIZE);
        } while (state.snake.some(segment => segment.x === x && segment.y === y));

        state.targetLetter = { x, y, char: targetChar };
    }

    // ===== 渲染 =====
    function render() {
        // 清空画布
        ctx.fillStyle = '#2d3748';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // 绘制网格 (可选, 轻微)
        drawGrid();

        // 绘制目标字母
        if (state.targetLetter) {
            drawTargetLetter();
        }

        // 绘制蛇
        drawSnake();
    }

    // ===== 绘制网格 =====
    function drawGrid() {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
        ctx.lineWidth = 1;

        for (let i = 0; i <= CONFIG.GRID_SIZE; i++) {
            const pos = i * CONFIG.CELL_SIZE;
            ctx.beginPath();
            ctx.moveTo(pos, 0);
            ctx.lineTo(pos, canvas.height);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(0, pos);
            ctx.lineTo(canvas.width, pos);
            ctx.stroke();
        }
    }

    // ===== 绘制蛇 =====
    function drawSnake() {
        state.snake.forEach((segment, index) => {
            const x = segment.x * CONFIG.CELL_SIZE;
            const y = segment.y * CONFIG.CELL_SIZE;
            const size = CONFIG.CELL_SIZE - 2;

            // 头部用不同颜色
            if (index === 0) {
                // 头部 - 渐变效果
                const gradient = ctx.createRadialGradient(
                    x + size/2, y + size/2, 0,
                    x + size/2, y + size/2, size/2
                );
                gradient.addColorStop(0, '#48bb78');
                gradient.addColorStop(1, '#38a169');
                ctx.fillStyle = gradient;
            } else {
                // 身体 - 根据位置渐变
                const opacity = 1 - (index / state.snake.length) * 0.3;
                ctx.fillStyle = `rgba(72, 187, 120, ${opacity})`;
            }

            // 圆角矩形
            roundRect(ctx, x + 1, y + 1, size, size, 4);
            ctx.fill();

            // 绘制眼睛 (头部)
            if (index === 0) {
                drawSnakeEyes(x, y, size);
            }
        });
    }

    // ===== 绘制蛇眼睛 =====
    function drawSnakeEyes(x, y, size) {
        ctx.fillStyle = 'white';
        const eyeSize = 3;
        const eyeOffset = size / 3;

        // 根据方向调整眼睛位置
        let eye1X = x + eyeOffset, eye1Y = y + eyeOffset;
        let eye2X = x + size - eyeOffset - eyeSize, eye2Y = y + eyeOffset;

        if (state.direction.x === 1) { // 向右
            eye1X = x + size - eyeOffset - eyeSize;
            eye2X = x + size - eyeOffset - eyeSize;
        } else if (state.direction.x === -1) { // 向左
            eye1X = x + eyeOffset;
            eye2X = x + eyeOffset;
        }

        if (state.direction.y === 1) { // 向下
            eye1Y = y + size - eyeOffset - eyeSize;
            eye2Y = y + size - eyeOffset - eyeSize;
        } else if (state.direction.y === -1) { // 向上
            eye1Y = y + eyeOffset;
            eye2Y = y + eyeOffset;
        }

        ctx.beginPath();
        ctx.arc(eye1X, eye1Y, eyeSize, 0, Math.PI * 2);
        ctx.arc(eye2X, eye2Y, eyeSize, 0, Math.PI * 2);
        ctx.fill();
    }

    // ===== 绘制目标字母 =====
    function drawTargetLetter() {
        const { x, y, char } = state.targetLetter;
        const pixelX = x * CONFIG.CELL_SIZE;
        const pixelY = y * CONFIG.CELL_SIZE;
        const size = CONFIG.CELL_SIZE;

        // 背景圆形
        const gradient = ctx.createRadialGradient(
            pixelX + size/2, pixelY + size/2, 0,
            pixelX + size/2, pixelY + size/2, size/2
        );
        gradient.addColorStop(0, '#f6ad55');
        gradient.addColorStop(1, '#ed8936');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(pixelX + size/2, pixelY + size/2, size/2 - 2, 0, Math.PI * 2);
        ctx.fill();

        // 发光效果
        ctx.shadowColor = '#ed8936';
        ctx.shadowBlur = 10;
        ctx.stroke();
        ctx.shadowBlur = 0;

        // 字母
        ctx.fillStyle = 'white';
        ctx.font = `bold ${size * 0.5}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(char.toUpperCase(), pixelX + size/2, pixelY + size/2 + 1);
    }

    // ===== 绘制圆角矩形工具 =====
    function roundRect(ctx, x, y, width, height, radius) {
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + width - radius, y);
        ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
        ctx.lineTo(x + width, y + height - radius);
        ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        ctx.lineTo(x + radius, y + height);
        ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.closePath();
    }

    // ===== 更新单词显示 =====
    function updateWordDisplay() {
        if (state.currentWordIndex >= state.words.length) return;

        const currentWord = state.words[state.currentWordIndex];
        const letters = VocabularyUtils.getLetters(currentWord.word);

        // 显示已收集的字母和待收集的字母
        let displayHTML = '';
        for (let i = 0; i < letters.length; i++) {
            if (i < state.currentLetterIndex) {
                // 已收集 - 绿色
                displayHTML += `<span class="collected">${letters[i].toUpperCase()}</span>`;
            } else if (i === state.currentLetterIndex) {
                // 当前目标 - 高亮
                displayHTML += `<span class="current">${letters[i].toUpperCase()}</span>`;
            } else {
                // 未收集 - 灰色
                displayHTML += `<span class="pending">_</span>`;
            }
        }

        // 如果是词组,显示空格
        const formattedWord = VocabularyUtils.formatDisplay(currentWord.word);
        targetWordEl.innerHTML = displayHTML;
        wordMeaningEl.textContent = currentWord.meaning;

        // 更新进度
        progressEl.textContent = `第 ${state.wordsCompleted + 1} / ${CONFIG.WORDS_PER_SESSION} 个`;
    }

    // ===== 更新分数 =====
    function updateScore() {
        scoreEl.textContent = state.score;
        comboEl.textContent = state.combo;
    }

    // ===== 游戏结束 =====
    function gameOver() {
        state.isPlaying = false;

        // 播放音效
        playSound('gameover');

        // 显示结果
        const currentWord = state.words[state.currentWordIndex];
        overlayTitle.textContent = '游戏结束';
        overlayMessage.innerHTML = `
            <p>撞到墙或自己的身体了!</p>
            <p style="margin-top: 10px; font-size: 14px; color: #666;">
                当前单词: <strong>${VocabularyUtils.formatDisplay(currentWord.word)}</strong><br>
                意思: ${currentWord.meaning}
            </p>
            <p style="margin-top: 10px;">得分: ${state.score} | 完成单词: ${state.wordsCompleted}</p>
        `;
        startBtn.textContent = '再玩一次';
        overlay.classList.remove('hidden');
    }

    // ===== 游戏完成 =====
    function gameComplete() {
        state.isPlaying = false;

        // 播放音效
        playSound('victory');

        // 显示结果
        overlayTitle.textContent = '🎉 恭喜完成!';
        overlayMessage.innerHTML = `
            <p>你完成了所有 ${CONFIG.WORDS_PER_SESSION} 个单词!</p>
            <p style="margin-top: 10px; font-size: 18px; color: #667eea;">
                最终得分: <strong>${state.score}</strong>
            </p>
        `;
        startBtn.textContent = '再玩一次';
        overlay.classList.remove('hidden');
    }

    // ===== 暂停/继续 =====
    function togglePause() {
        state.isPaused = !state.isPaused;
        if (state.isPaused) {
            overlayTitle.textContent = '已暂停';
            overlayMessage.textContent = '按空格键继续游戏';
            startBtn.textContent = '继续';
            startBtn.onclick = () => {
                state.isPaused = false;
                overlay.classList.add('hidden');
            };
            overlay.classList.remove('hidden');
        }
    }

    // ===== 单词完成动画 =====
    function showWordCompleteAnimation() {
        // 简单的闪烁效果
        targetWordEl.style.animation = 'pulse 0.5s ease-in-out 2';
        setTimeout(() => {
            targetWordEl.style.animation = '';
        }, 1000);
    }

    // ===== 音效 (可选) =====
    function playSound(type) {
        // 简单的蜂鸣声 (如果浏览器支持)
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (!AudioContext) return;

            const ctx = new AudioContext();
            const oscillator = ctx.createOscillator();
            const gainNode = ctx.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(ctx.destination);

            switch(type) {
                case 'collect':
                    oscillator.frequency.value = 800;
                    gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
                    oscillator.start(ctx.currentTime);
                    oscillator.stop(ctx.currentTime + 0.1);
                    break;
                case 'complete':
                    oscillator.frequency.value = 600;
                    gainNode.gain.setValueAtTime(0.2, ctx.currentTime);
                    oscillator.frequency.linearRampToValueAtTime(1200, ctx.currentTime + 0.3);
                    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
                    oscillator.start(ctx.currentTime);
                    oscillator.stop(ctx.currentTime + 0.5);
                    break;
                case 'gameover':
                    oscillator.frequency.value = 200;
                    gainNode.gain.setValueAtTime(0.2, ctx.currentTime);
                    oscillator.frequency.linearRampToValueAtTime(100, ctx.currentTime + 0.5);
                    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
                    oscillator.start(ctx.currentTime);
                    oscillator.stop(ctx.currentTime + 0.5);
                    break;
            }
        } catch (e) {
            // 静音模式
        }
    }

    // ===== 启动 =====
    // 等待 DOM 和词汇表加载
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
