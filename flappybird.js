//board
let board;
let boardWidth =360;
let boardHeight = 640;
let context;

//bird
let birdWidth = 34; //bird width/height ratio = 408/220 = 17/12
let birdHeight = 24; //bird height
let birdX = boardWidth/8; //bird x position
let birdY = boardHeight/2; //bird y position
let birdImg; //bird image

let bird = {
    x: birdX,
    y: birdY,
    width: birdWidth,
    height: birdHeight
}

//pipes
let pipeArray = []; //array of pipes
let pipeWidth = 64; //pipe width/height ratio = /512 = 1/1
let pipeHeight = 512; //pipe height
let pipeX = boardWidth; //pipe x position
let pipeY = 0; //pipe y position

let topPipeImg; //top pipe image
let bottomPipeImg; //bottom pipe image

//physics
let velocityX = -2; //pipes moving left speed
let velocityY = 0; //bird jump speed
let gravity = 0.1;

let gameOver = false;
let score=0;



window.onload = function() {
    board = document.getElementById("board");
    board.width = boardWidth;
    board.height = boardHeight;
    context = board.getContext("2d"); //used to draw on the board

    //draw flappy bird
    // context.fillStyle = "green";
    //context.fillRect(bird.x, bird.y, bird.width, bird.height); //draw the bird

    //load the bird image
    birdImg = new Image(); //create a new image object
    birdImg.src = "./flappybird.png"; //set the source of the image
    context.drawImage(birdImg, bird.x, bird.y, bird.width, bird.height); //draw the image on the board
    birdImg.onload = function() { //when the image is loaded
        context.drawImage(birdImg, bird.x, bird.y, bird.width, bird.height); //draw the image on the board
    }
    
    topPipeImg = new Image(); //create a new image object
    topPipeImg.src = "./toppipe.png"; //set the source of the image

    bottomPipeImg = new Image(); //create a new image object
    bottomPipeImg.src = "./bottompipe.png"; //set the source of the image

    requestAnimationFrame(update); //start the game loop
    setInterval(placePipes, 1500); //every 1500 secs
    document.addEventListener("keydown", moveBird);
}

function update() {
    requestAnimationFrame(update); //request the next frame
    if (gameOver) {
        return;
    }
    context.clearRect(0, 0, boardWidth, boardHeight); //clear the board

    //bird
    velocityY += gravity;
    //bird.y += velocityY;
    bird.y=Math.max(bird.y + velocityY, 0); //apply gravity to current bird.y
    context.drawImage(birdImg, bird.x, bird.y, bird.width, bird.height); //draw the image on the board

    if (bird.y > board.height) {
        gameOver = true;
    }

    //pipes
    for (let i=0; i<pipeArray.length; i++) {
        let pipe = pipeArray[i];
        pipe.x += velocityX;
        context.drawImage(pipe.img, pipe.x, pipe.y, pipe.width, pipe.height);

        if(!pipe.passed && bird.x > pipe.x + pipe.width) {
            score += 0.5; // 0.5 because there are two pipes
            pipe.passed = true;
        }

        if  (detectCollision(bird, pipe)) {
            gameOver = true;
        }
    }

    //clear pipes
    while (pipeArray.length > 0 && pipeArray[0].x < -pipeWidth) {
        pipeArray.shift(); //remove first element from the array
    }

    //score
    context.fillStyle="white";
    context.font="45px sans-serif";
    context.fillText(score ,5 ,45);

    if (gameOver) {
        context.fillText("LOSER!!!", 5, 90);
    }
}

function placePipes() {
    if (gameOver) {
        return;
    }

    //(0-1) * pipeHeight/2
    //0 -> -128 (pipeHeight/4)
    //1 -> -128 - 256 (pipeHeight/4 - pipeHeight/2) = -3/4 pipeHeight
    let  randomPipeY = pipeY - pipeHeight/4 - Math.random()*(pipeHeight/2);
    let openingSpace = board.height/4;

    let topPipe = {
        img: topPipeImg,
        x : pipeX,
        y : randomPipeY,
        width : pipeWidth,
        height : pipeHeight,
        passed : false
    }

    pipeArray.push(topPipe);

    let bottomPipe = {
        img : bottomPipeImg,
        x : pipeX,
        y : randomPipeY + pipeHeight + openingSpace,
        width : pipeWidth,
        height : pipeHeight,
        passed : false
    }
    pipeArray.push(bottomPipe);
}

function moveBird(e) {
    if (e.code == "Space" || e.code == "ArrowUp" || e.code == "KeyX") {
        //jump
        velocityY = -3;

        //reset game
        if (gameOver) {
            bird.y = birdY;
            pipeArray = [];
            score = 0;
            gameOver = false;
        }

    }
}

function detectCollision(a,b){
    return a.x < b.x + b.width &&
            a.x + a.width > b.x &&
            a.y < b.y + b.height &&
            a.y + a.height > b.y;
}