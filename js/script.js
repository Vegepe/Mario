const mario = document.querySelector('.mario');
const maraca = document.querySelector('.maraca');
const pipe = document.querySelector('.pipe');
const dirt = document.querySelector('.dirt');
const explosion = document.querySelector('.explosion');

const startMusic = document.getElementById('start-music');
const bgMusic = document.getElementById('background-music');

const jumpSound = document.getElementById('jump-sound');
const deathSound = document.getElementById('death-sound');
const bellSound = document.getElementById('bell-sound');
const goSound = document.getElementById('go-sound');
const barkSound = document.getElementById('bark');
const bananaSound = document.getElementById('banana-sound');
const whistleSound = document.getElementById('whistle-sound');
const carSound = document.getElementById('car-sound');
const swingSound = document.getElementById('swing');

const startScreen = document.getElementById('start-screen');
const playButton = document.getElementById('play-button');
const countdown = document.getElementById('countdown');

const scoreDisplay = document.getElementById('score');
const scoreContainer = document.getElementById('score-container');

const banana = document.querySelector('.banana');

let jumpTimeout = null;
let isJumping = false;
let score = 0;
let gameStarted = false;
let gameActive = true;

let marioPositionX = 0;
const speed = 5;
let movingLeft = false;
let movingRight = false;

let oldMarioPositionX = marioPositionX;
const gap = 100;
const marioWidth = mario.offsetWidth;
const maxWidth = window.innerWidth;

let bananaX = window.innerWidth;
const bananaSpeed = 3;

function moveBanana() {
    if (!gameStarted || !gameActive) return;

    banana.style.display = 'block';
    bananaX -= bananaSpeed;
    if (bananaX + banana.offsetWidth < 0) {
        bananaX = window.innerWidth;
    }
    banana.style.left = bananaX + 'px';

    checkBananaCollision();
    requestAnimationFrame(moveBanana);
}

function checkBananaCollision() {
    const marioRect = mario.getBoundingClientRect();
    const bananaRect = banana.getBoundingClientRect();

    const collision = !(
        marioRect.right < bananaRect.left ||
        marioRect.left > bananaRect.right ||
        marioRect.bottom < bananaRect.top ||
        marioRect.top > bananaRect.bottom
    );

    if (collision) {
        score += 1;
        scoreDisplay.textContent = `Pontuação: ${score}`;
        bananaSound.currentTime = 0;
        bananaSound.play();

        if (score === 1) {
            scoreContainer.classList.add('visible');
            whistleSound.currentTime = 0;
            whistleSound.play();
        }
    }
}

const jump = () => {
    if (!gameActive || isJumping) return;
    isJumping = true;
    mario.classList.add('jump');
    mario.src = 'img/mario-jump.png';
    jumpSound.currentTime = 0;
    jumpSound.play();

    mario.addEventListener('animationend', function handler() {
        mario.classList.remove('jump');
        mario.src = 'img/mario-walk.gif';
        isJumping = false;
        mario.removeEventListener('animationend', handler);
    });
};

function pauseAnimations() {
    document.querySelectorAll('.game-board *, .dirt').forEach(el => {
        el.style.animationPlayState = 'paused';
    });
}

function resumeAnimations() {
    document.querySelectorAll('.game-board *, .dirt').forEach(el => {
        el.style.animationPlayState = 'running';
    });
}

window.onload = () => {
    pauseAnimations();
    startMusic.play().catch(() => {});
};

playButton.addEventListener('click', () => {
    playButton.style.display = 'none';
    countdown.style.display = 'block';
    pauseAnimations();

    let count = 3;
    countdown.textContent = count;
    bellSound.currentTime = 0;
    bellSound.play();

    const countdownInterval = setInterval(() => {
        count--;
        if (count > 0) {
            countdown.textContent = count;
            bellSound.currentTime = 0;
            bellSound.play();
        } else if (count === 0) {
            countdown.textContent = 'Vai!';
            goSound.currentTime = 0;
            goSound.play();
        } else {
            clearInterval(countdownInterval);
            countdown.style.display = 'none';
            startScreen.style.display = 'none';
            gameStarted = true;
            resumeAnimations();
            
            startMusic.pause();

            bgMusic.play();
            moveBanana();
        }
    }, 1000);
});

const loop = setInterval(() => {
    if (!gameStarted || !gameActive) return;

    const marioRect = mario.getBoundingClientRect();
    const pipeRect = pipe.getBoundingClientRect();
    const maracaRect = maraca.getBoundingClientRect();
    const distanceMaracaPipe = pipeRect.left - maracaRect.right;

    const marioCollisionRect = {
        left: marioRect.left + 60,
        right: marioRect.right - 30,
        top: marioRect.top,
        bottom: marioRect.bottom
    };

    const pipeCollisionRect = {
        left: pipeRect.left,
        right: pipeRect.right,
        top: pipeRect.top,
        bottom: pipeRect.bottom
    };

    oldMarioPositionX = marioPositionX;

    if (movingRight) marioPositionX += speed;
    if (movingLeft) marioPositionX -= speed;

    if (marioPositionX < 0) marioPositionX = 0;
    if (marioPositionX + marioWidth > maxWidth) marioPositionX = maxWidth - marioWidth;

    mario.style.left = marioPositionX + 'px';

    let maracaPosX = parseInt(window.getComputedStyle(maraca).left);
    let distance = marioPositionX - maracaPosX;

    if (Math.abs(distance) > gap) {
        maraca.style.left = (maracaPosX + (distance > 0 ? speed : -speed)) + 'px';
    }

    if (distanceMaracaPipe > 0 && distanceMaracaPipe < 150 && !maraca.classList.contains('jump')) {
        maraca.classList.add('jump');
        jumpSound.play();
        maraca.addEventListener('animationend', function handler() {
            maraca.classList.remove('jump');
            maraca.removeEventListener('animationend', handler);
        });
    }

    const collision = !(
        marioCollisionRect.right < pipeCollisionRect.left ||
        marioCollisionRect.left > pipeCollisionRect.right ||
        marioCollisionRect.bottom < pipeCollisionRect.top ||
        marioCollisionRect.top > pipeCollisionRect.bottom
    );

    if (collision) {
        gameActive = false;
        mario.classList.remove('jump');
        if (jumpTimeout) clearTimeout(jumpTimeout);
        isJumping = false;

        mario.style.animation = 'none';
        mario.style.bottom = window.getComputedStyle(mario).bottom;

        deathSound.play();
        bgMusic.pause();
        pauseAnimations();

        setTimeout(() => {
            maraca.classList.add('transition');
            maraca.style.left = '0px';

            setTimeout(() => {
                maraca.classList.add('shake');
                swingSound.play();

                const swingInterval = setInterval(() => {
                    swingSound.currentTime = 0;
                    swingSound.play();
                }, 400);

                setTimeout(() => {
                    maraca.classList.remove('shake');
                    clearInterval(swingInterval);
                    maraca.src = 'img/toby-walk.gif';
                    maraca.style.width = '60px';
                    maraca.style.height = '50px';
                    barkSound.play();

                    setTimeout(() => {
                        maraca.style.left = 'calc(120vw)';
                        carSound.currentTime = 0;
                        carSound.play();

                        setTimeout(() => {
                            explosion.style.display = 'block';
                            const boom = new Audio('audio/explosion.mp3');
                            boom.play();

                            setTimeout(() => {
                                location.reload();
                            }, 1000);
                        }, 1450);
                    }, 1500);
                }, 2000);
            }, 2000);
        }, 2500);

        document.querySelectorAll('.maraca, .clouds, .huh').forEach(el => {
            el.style.animationPlayState = 'running';
        });

        mario.src = 'img/mario-hit.png';
        mario.style.width = '75px';
        mario.style.marginLeft = '50px';
        clearInterval(loop);
    }
}, 10);

document.addEventListener('keydown', (e) => {
    if (!gameStarted || !gameActive) return;
    if (e.code === 'ArrowRight' || e.key === 'd') movingRight = true;
    if (e.code === 'ArrowLeft' || e.key === 'a') movingLeft = true;
    if (e.code === 'Space' || e.key === 'ArrowUp' || e.key === 'w') jump();
});

document.addEventListener('keyup', (e) => {
    if (!gameActive) return;
    if (e.code === 'ArrowRight' || e.key === 'd') movingRight = false;
    if (e.code === 'ArrowLeft' || e.key === 'a') movingLeft = false;
});
