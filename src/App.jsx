import { useState } from 'react'
import './App.css'
import axios from 'axios'
import Userpiece from './components/Userpiece';
import Oppopiece from './components/Opponent';
import Validpiece from './components/Validpiece';
function App() {
  const [grid, setGrid] = useState([
    [0,1,0,1,0,1,0,1], 
    [1,0,1,0,1,0,1,0],
    [0,1,0,1,0,1,0,1],
    [0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0],
    [2,0,2,0,2,0,2,0],
    [0,2,0,2,0,2,0,2],
    [2,0,2,0,2,0,2,0]
  ]);

  const [player,setPlayer] = useState(1); 
  const [coordi,setCoordi] = useState({x:0,y:0});
  const [validMoves, setValidMoves] = useState([]);

  
  async function callBackend(newGrid) {
  try {
    const res = await axios.post("http://localhost:3000/player-move", {
      matrix: newGrid
    });
    const updatedMatrix = res.data.valid_move;
    setGrid(updatedMatrix);
    setPlayer(1); 
  } catch (err) {
    console.error("Error calling backend:", err);
  }
}

 function endTurn(updatedGrid) {
  if (player === 1) {
    
    setPlayer(2);
    callBackend(updatedGrid); 
  } else {
    
    setPlayer(1);
  }
}
  function jumping(matrix,idx1,idx2,player){
    const enemy = player % 2 + 1;
    const delta = (player===1)?1:-1;
    if(idx1+2*delta>=0 && idx1+2*delta<8 && idx2+2<8 &&
       matrix[idx1+delta][idx2+1]===enemy && matrix[idx1+2*delta][idx2+2]===0){
       return true;
    }
    if(idx1+2*delta>=0 && idx1+2*delta<8 && idx2-2>=0 &&
       matrix[idx1+delta][idx2-1]===enemy && matrix[idx1+2*delta][idx2-2]===0){
      return true;
    }
    return false;
  }

  function getvalidMoves(matrix,x,y,num){
    const ans=[];
    const delta=(num===1)?1:-1;
    const enem=num%2+1;
    if(x+delta>=0 && x+delta<8 && matrix[x+delta][y]===0){
      ans.push([x+delta,y])
    }
    if(x+2*delta>=0 && x+2*delta<8 && y-2>=0 &&
       matrix[x+2*delta][y-2]===0 && matrix[x+delta][y-1]===enem){
      ans.push([x+2*delta,y-2,{captured:[x+delta,y-1]}])
    }
    if(x+2*delta>=0 && x+2*delta<8 && y+2<8 &&
       matrix[x+2*delta][y+2]===0 && matrix[x+delta][y+1]===enem){
      ans.push([x+2*delta,y+2,{captured:[x+delta,y+1]}])
    }
    return ans;
  }

  function applyMoves(matrix, x,y,validmoves,num){
    const new_mat=matrix.map(row=>[...row]);

    
    for (let i = 0; i < 8; i++) {
      for (let j = 0; j < 8; j++) {
        if (new_mat[i][j] === 5) new_mat[i][j] = 0;
      }
    }

    new_mat[coordi.x][coordi.y]=0;
    const chosenMove = validmoves.find(m => m[0] === x && m[1] === y);
    let flag=false;
    if(chosenMove){
      new_mat[x][y]=num;
      if(chosenMove[2]?.captured){
        const [cx,cy]=chosenMove[2].captured;
        new_mat[cx][cy]=0;
        flag=true;
      }
    }
    return [new_mat,flag];
  }

  function feasiblemove(idx1,idx2){ 
    const enemy=player%2+1;
    const matrix=grid;

    
    if(grid[idx1][idx2]===enemy) return;

    
    if(grid[idx1][idx2]===5){
      const [new_mat,flag]=applyMoves(matrix,idx1,idx2,validMoves,player);
      setGrid(new_mat);

      if(jumping(new_mat,idx1,idx2,player) && flag){
        return; 
      }

      endTurn(new_mat);
      return;
    }

    
    if(grid[idx1][idx2]===player){
      const new_mat=grid.map((row)=>row.map((col)=>(col===5 ? 0 : col)));
      const all_mov=getvalidMoves(new_mat,idx1,idx2,player);

      for(let i=0;i<all_mov.length;i++){
        let a=all_mov[i][0];
        let b=all_mov[i][1];
        new_mat[a][b]=5;
      }
      setGrid(new_mat);
      setCoordi({x:idx1,y:idx2});
      setValidMoves(all_mov);
    }
  }

  return (
    <>
      <div className='matrix'>
        {
         grid.map((arr,idx)=>(
           <div key={idx} className='row'>
             {
               arr.map((ele,pdx)=>(
                 <button 
                   onClick={()=>feasiblemove(idx,pdx)} 
                   key={pdx}
                   className={`btn ${(idx + pdx) % 2 === 0 ? "light-square" : "dark-square"}`}
                 >
                   {ele === 1 && <Oppopiece/>}
                   {ele === 2 && <Userpiece/>}
                   {ele === 5 && <Validpiece/>}
                 </button>
               ))
             }
           </div>
         ))
        }
      </div>
      
    </>
  )
}

export default App
