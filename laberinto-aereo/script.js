(function(){
    const canvas = document.getElementById('mazeCanvas');
    const ctx = canvas.getContext('2d');
    const inputCols = document.getElementById('inputCols');
    const inputRows = document.getElementById('inputRows');
    const inputSize = document.getElementById('inputSize');
    const btnGenerate = document.getElementById('btnGenerate');
    const btnReset = document.getElementById('btnReset');
    const status = document.getElementById('status');

    let cols = parseInt(inputCols.value,10);
    let rows = parseInt(inputRows.value,10);
    let cellSize = parseInt(inputSize.value,10);

    let grid = [];
    let stack = [];
    let current = null;
    let player = {x:0,y:0};
    let goal = {x:0,y:0};
    let paused = false;

    function resizeCanvas(){
        canvas.width = cols * cellSize;
        canvas.height = rows * cellSize;
        // high DPI handling
        const dpr = window.devicePixelRatio || 1;
        if(dpr!==1){
            canvas.style.width = canvas.width + 'px';
            canvas.style.height = canvas.height + 'px';
            canvas.width *= dpr;
            canvas.height *= dpr;
            ctx.scale(dpr,dpr);
        }
    }

    function Cell(i,j){
        this.i = i; this.j = j;
        this.visited = false;
        this.walls = {top:true,right:true,bottom:true,left:true};
    }

    function index(i,j){
        if(i<0||j<0||i>=cols||j>=rows) return -1;
        return j*cols + i;
    }

    function neighbors(cell){
        const n = [];
        const i = cell.i, j = cell.j;
        const top = grid[index(i,j-1)];
        const right = grid[index(i+1,j)];
        const bottom = grid[index(i,j+1)];
        const left = grid[index(i-1,j)];
        if(top && !top.visited) n.push(top);
        if(right && !right.visited) n.push(right);
        if(bottom && !bottom.visited) n.push(bottom);
        if(left && !left.visited) n.push(left);
        return n;
    }

    function removeWalls(a,b){
        const dx = a.i - b.i;
        if(dx === 1){ a.walls.left = false; b.walls.right = false; }
        else if(dx === -1){ a.walls.right = false; b.walls.left = false; }
        const dy = a.j - b.j;
        if(dy === 1){ a.walls.top = false; b.walls.bottom = false; }
        else if(dy === -1){ a.walls.bottom = false; b.walls.top = false; }
    }

    function generate(){
        grid = [];
        stack = [];
        for(let j=0;j<rows;j++){
            for(let i=0;i<cols;i++) grid.push(new Cell(i,j));
        }
        current = grid[0];
        current.visited = true;
        stack.push(current);

        while(stack.length){
            const neighborsUnvis = neighbors(current);
            if(neighborsUnvis.length){
                const next = neighborsUnvis[Math.floor(Math.random()*neighborsUnvis.length)];
                next.visited = true;
                stack.push(current);
                removeWalls(current,next);
                current = next;
            } else {
                current = stack.pop();
            }
        }

        // set player and goal
        player.x = 0; player.y = 0;
        goal.x = cols-1; goal.y = rows-1;
        status.textContent = 'Laberinto generado';
        draw();
    }

    function draw(){
        ctx.clearRect(0,0,canvas.width,canvas.height);
        // draw cells
        for(const c of grid){
            const x = c.i*cellSize;
            const y = c.j*cellSize;
            ctx.strokeStyle = '#31547a';
            ctx.lineWidth = 2;
            if(c.walls.top){ ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+cellSize,y); ctx.stroke(); }
            if(c.walls.right){ ctx.beginPath(); ctx.moveTo(x+cellSize,y); ctx.lineTo(x+cellSize,y+cellSize); ctx.stroke(); }
            if(c.walls.bottom){ ctx.beginPath(); ctx.moveTo(x+cellSize,y+cellSize); ctx.lineTo(x,y+cellSize); ctx.stroke(); }
            if(c.walls.left){ ctx.beginPath(); ctx.moveTo(x,y+cellSize); ctx.lineTo(x,y); ctx.stroke(); }
        }

        // goal
        ctx.fillStyle = '#16a34a';
        ctx.fillRect(goal.x*cellSize + 4, goal.y*cellSize + 4, cellSize-8, cellSize-8);

        // player
        ctx.fillStyle = '#f59e0b';
        const px = player.x*cellSize + cellSize/2;
        const py = player.y*cellSize + cellSize/2;
        const r = Math.max(6, cellSize*0.22);
        ctx.beginPath(); ctx.arc(px,py,r,0,Math.PI*2); ctx.fill();

        // grid overlay (optional subtle)
    }

    function canMove(dx,dy){
        const i = player.x, j = player.y;
        const cell = grid[index(i,j)];
        if(!cell) return false;
        if(dx === 1) return !cell.walls.right;
        if(dx === -1) return !cell.walls.left;
        if(dy === 1) return !cell.walls.bottom;
        if(dy === -1) return !cell.walls.top;
        return false;
    }

    function move(dx,dy){
        if(paused) return;
        if(canMove(dx,dy)){
            player.x += dx; player.y += dy;
            draw();
            checkGoal();
        }
    }

    function checkGoal(){
        if(player.x === goal.x && player.y === goal.y){
            status.textContent = '¡Meta alcanzada! Presiona "Generar laberinto" para nuevo reto.';
        }
    }

    function keyHandler(e){
        const key = e.key;
        if(key === ' '){ paused = !paused; status.textContent = paused ? 'Pausado' : 'Reanudado'; return; }
        if(paused) return;
        if(key === 'ArrowUp' || key === 'w' || key === 'W'){ move(0,-1); e.preventDefault(); }
        if(key === 'ArrowDown' || key === 's' || key === 'S'){ move(0,1); e.preventDefault(); }
        if(key === 'ArrowLeft' || key === 'a' || key === 'A'){ move(-1,0); e.preventDefault(); }
        if(key === 'ArrowRight' || key === 'd' || key === 'D'){ move(1,0); e.preventDefault(); }
    }

    btnGenerate.addEventListener('click',()=>{
        cols = clamp(parseInt(inputCols.value,10),5,60);
        rows = clamp(parseInt(inputRows.value,10),5,40);
        cellSize = clamp(parseInt(inputSize.value,10),12,64);
        resizeCanvas();
        generate();
    });

    btnReset.addEventListener('click',()=>{ player.x=0; player.y=0; draw(); status.textContent='Jugador reiniciado'; });

    function clamp(v,min,max){ return isNaN(v)?min:Math.max(min,Math.min(max,v)); }

    window.addEventListener('keydown',keyHandler);

    // inicial
    resizeCanvas();
    generate();
})();