function sleep(ms) {
	return new Promise(resolve => setTimeout(resolve, ms));
}

var birdImg = new Image();
birdImg.src = 'images/bird.png';
var birdUpImg = new Image();
birdUpImg.src = 'images/birdUp.png';
var birdDownImg = new Image();
birdDownImg.src = 'images/birdDown.png';
var pipeHeadImg = new Image();
pipeHeadImg.src = 'images/pipeHead.png'
var pipeBodyImg = new Image();
pipeBodyImg.src = 'images/pipeBody.png';
var bgImg = new Image();
bgImg.src = 'images/bg.png';

var cnv = document.getElementById('cnv');
var ctx = cnv.getContext('2d');
var cnv2 = document.getElementById('cnv2');
var ctx2 = cnv2.getContext('2d');
var scoreBox = document.getElementById('scoreBox');
var introBox = document.getElementById('introBox');
var playBox = document.getElementById('playBox');

var start = document.getElementById('start');
var notifyText = document.getElementById('notifyText');
var notifyScore = document.getElementById('notifyScore');
var notifyHighScore = document.getElementById('notifyHighScore');
var notifyBox = document.getElementById('notifyBox');
var replayBtn = document.getElementById('replay');

var baseHeight = 70, minDist = 0;
var bird, pipes = [], pipeGen, stopPipeGen = false;
var bg1 = {x:0,y:0}, bg2 = {x:cnv.width,y:0}, bg3 = {x:2*cnv.width,y:0};
var score = 0;

if (!localStorage.flappyScore) {
	localStorage.flappyScore = 0;
}

function randInt(min,max){
	return Math.floor(Math.random() * (max - min + 1) + min);
}

function notify(text){
	notifyText.innerHTML = text;
	notifyScore.innerHTML = score;
	notifyHighScore.innerHTML = localStorage.flappyScore;
	notifyBox.classList.remove('hidden');

	replayBtn.addEventListener('click',function(){
		location.reload();
	});
}

function collision(obj1,obj2){
	if (obj1.x + obj1.w >= obj2.x &&
  		obj1.x <= obj2.x + obj2.w &&
  		obj1.y + obj1.h >= obj2.y &&
 		obj1.y <= obj2.y + obj2.h) {
    	return true;
	}
	return false;
}


function createBird(X,Y){
	var gVal = 0.8;
	this.self = this;
	this.x = X;
	this.y = Y;
	this.w = birdImg.width;
	this.h = birdImg.height;
	this.vel = 0;
	this.gravity = gVal;
	this.g = gVal;
	this.moveReq;

	this.move = function(){
		ctx.clearRect(this.x-1,this.y-1,this.w+2,this.h+2);
		this.y += this.vel;

		if (this.y + this.h < cnv.height - baseHeight) {
			this.gravity = this.g;
			this.vel += this.gravity;
		}
		else if (this.y > 0){
			if (this.vel > 0) {
				this.vel = 0;
			}
			this.gravity = 0;
		}
		if (this.y <= 0) {
			this.vel = 0;
			this.gravity = this.g;
			this.vel += this.gravity;
		}

		bgSlide();
		if (this.vel > 0) {
			ctx.drawImage(birdDownImg,this.x,this.y);
		}
		else if (this.vel < 0) {
			ctx.drawImage(birdUpImg,this.x,this.y);
		}
		else {
			ctx.drawImage(birdImg,this.x,this.y);
		}
		this.moveReq = window.requestAnimationFrame(this.move.bind(this));
	};
}



function createPipe(X,Y,W,H,dir,index){
	this.self = this;
	this.x = X;
	this.y = Y;
	this.w = W;
	this.h = H;
	this.vel = 0;
	this.moveReq;
	this.dir = dir;
	this.index = index;
	this.stopMove = false;

	if (this.dir == 'lower') {
		ctx.drawImage(pipeHeadImg,this.x,this.y);
		var remHeight = this.h - pipeHeadImg.height;
		let y = this.y+pipeHeadImg.height;
		ctx.drawImage(pipeBodyImg,this.x,y,this.w,remHeight);
	}
	else if (this.dir == 'upper') {
		ctx.drawImage(pipeHeadImg,this.x, this.y + this.h - pipeHeadImg.height);
		var remHeight = this.h - pipeHeadImg.height;
		ctx.drawImage(pipeBodyImg,this.x,0,this.w,remHeight);
	}

	this.move = function(){
		ctx.clearRect(this.x-1,this.y-1,this.w+2,this.h+2);
		this.x += this.vel;
		if (this.x + this.w <= 0) {
			this.stopMove = false;
		}

		if (this.dir == 'lower') {
			ctx.drawImage(pipeHeadImg,this.x,this.y);
			var remHeight = this.h - pipeHeadImg.height;
			let y = this.y+pipeHeadImg.height;
			ctx.drawImage(pipeBodyImg,this.x,y,this.w,remHeight);
		}
		else if (this.dir == 'upper') {
			ctx.drawImage(pipeHeadImg,this.x, this.y + this.h - pipeHeadImg.height);
			var remHeight = this.h - pipeHeadImg.height;
			ctx.drawImage(pipeBodyImg,this.x,0,this.w,remHeight);
		}

		if (collision(bird,this.self)) {
			notify('Game Over');
			stopPipeGen = true;
			for(var i=0; i<pipes.length; i++){
				pipes[i].stopMove = true;
				window.cancelAnimationFrame(bird.moveReq);
			}
		}
		else if(this.x == bird.x){
			if (this.index%2 == 0) {
				score++;
				if (score > Number(localStorage.flappyScore)) {
					localStorage.flappyScore = score;
				}
				scoreBox.innerHTML = score;
			}
		}

		if (!this.stopMove) {
			this.moveReq = window.requestAnimationFrame(this.move.bind(this));
		}
	};
}

function bgSlide(){
	ctx2.clearRect(0,0,cnv2.width,cnv2.height);
	bg1.x -= 5;
	bg2.x -= 5;
	bg3.x -= 5;
	if (bg1.x + bgImg.width <= 0) {
		bg1.x = bg2.x;
		bg2.x = bg3.x;
		bg3.x = bg3.x + bgImg.width; 
	}
	ctx2.drawImage(bgImg,bg1.x,bg1.y);
	ctx2.drawImage(bgImg,bg2.x,bg2.y);
	ctx2.drawImage(bgImg,bg3.x,bg3.y);
	//window.requestAnimationFrame(bgSlide);
}

async function generatePipes(){	
	// lower pipe
	var relHeight = randInt(15,60);
	var w = 100;
	var h = Math.round(cnv.height * relHeight/100);
	var x = cnv.width + 10;
	var y = cnv.height - h;
	var pipeLen = pipes.length;
	pipes.push(new createPipe(x,y,w,h,'lower',pipeLen));
	pipeLen = pipes.length-1;
	pipes[pipeLen].vel = -5;
	pipes[pipeLen].move();

	//upper pipe
	y = 0;
	var avHeight = cnv.height - h - minDist;
	relHeight = randInt(75,100);
	h = Math.round(avHeight * relHeight/100);
	var pipeLen = pipes.length;
	pipes.push(new createPipe(x,y,w,h,'upper',pipeLen));
	pipeLen = pipes.length-1;
	pipes[pipeLen].vel = -5;
	pipes[pipeLen].move();

	var time = 2000;
	await sleep(time);

	if (!stopPipeGen) {
		pipeGen = window.requestAnimationFrame(generatePipes);
	}
}


var check;
bgImg.onload = function(){
	check = setInterval(function(){
		if (!playBox.classList.contains('hidden') &&
			birdImg.complete && birdImg.naturalHeight !== 0 &&
			birdDownImg.complete && birdDownImg.naturalHeight !== 0 &&
			birdUpImg.complete && birdUpImg.naturalHeight !== 0 &&
			pipeHeadImg.complete && pipeHeadImg.naturalHeight !== 0 &&
			pipeBodyImg.complete && pipeBodyImg.naturalHeight !== 0) {
			clearInterval(check);

			bird = new createBird(cnv.width/2-100,cnv.height/2);
			minDist = birdUpImg.height*2.2;
			generatePipes();
			bird.move();

			if (window.innerHeight > 800) {
				bird.g = 0.5;
				bird.gravity = 0.5;
			}
		}
	},50);
}

start.onclick = function(){
	introBox.classList.add('hidden');
	playBox.classList.remove('hidden');
};

document.onkeydown = function(e){ // LURD
	if (playBox.classList.contains('hidden') && e.keyCode == 13) {
		introBox.classList.add('hidden');
		playBox.classList.remove('hidden');
	}
	if (!playBox.classList.contains('hidden') && 
		e.keyCode == 38 || e.keyCode == 32) { // up
		if (bird.y <= 0) {
			this.vel = 0;
		}
		else{
			if (bird.vel >= 0) {
				bird.vel = -4.5;
			}
			else{
				bird.vel -= 1;
			}
		}
	}
};

cnv.ontouchstart = function(){
	if (!playBox.classList.contains('hidden')) { // up
		if (bird.y <= 0) {
			this.vel = 0;
		}
		else{
			if (bird.vel >= 0) {
				bird.vel = -5.5;
			}
			else{
				bird.vel -= 1;
			}
		}
	}
};

document.ontouchend = function(e){
	if (e.target != start && !start.contains(e.target)) {
		e.preventDefault();
	}
};