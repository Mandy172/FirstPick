// Wide pixel panorama. Work on a small integer grid so the skyline stays crisp.
function paintSky(night) {
  const canvas = document.getElementById('land');
  const w = canvas.width = 600, h = canvas.height = 132;
  const ctx = canvas.getContext('2d');
  let seed = 88;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  function box(x,y,width,height,color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x),Math.round(y),Math.round(width),Math.round(height));
  }
  const sky = ctx.createLinearGradient(0,0,0,114);
  sky.addColorStop(0,night ? '#24215e' : '#bdb5ff');
  sky.addColorStop(.5,night ? '#6453a7' : '#f9ccdc');
  sky.addColorStop(.9,night ? '#9564ac' : '#ffdcad');
  box(0,0,w,h,sky);
  const glow=ctx.createRadialGradient(453,63,5,453,63,107);
  glow.addColorStop(0,night?'#bfbaff66':'#ffedaf');
  glow.addColorStop(1,'#ffbb9300');
  box(0,0,w,h,glow);
  for(let i=0;i<75;i++)box(280+rand()*320,rand()*68,1,1,'#fff9');
  for(let y=-19;y<=19;y++){
    const r=Math.round(Math.sqrt(370-y*y));
    box(453-r,60+y,r*2,1,night?'#f3edff':'#fff9dc');
  }
  function cloud(x,y,n) {
    const color=night?'#9289d6':'#fff1eb';
    box(x-n,y,2*n,2,color);
    for(let i=0;i<8;i++) {
      const d=rand()*1.5-.75, height=2+(1-Math.abs(d))*rand()*7;
      box(x+d*n-5,y-height,10,height,color);
    }
    box(x+n+4,y,7,1,color);
    box(x-7,y+4,n,1,color);
  }
  cloud(360,37,27);cloud(566,25,21);cloud(408,56,17);cloud(488,32,10);cloud(312,64,15);
  for (const [x,y] of [[397,25],[408,20],[418,29]]) {
    [0,1,1,2,1,1,0].forEach((off,j)=>box(x+j,y+off,1,1,night?'#e4dafe':'#594282'));
  }
  function line(points,x) {
    const i=points.findIndex(p=>p[0]>x);
    const [a,b]=points[i-1], [c,d]=points[i];
    return b+(x-a)*(d-b)/(c-a);
  }
  function ridge(points,base,light,snow) {
    let rough=0;
    for(let x=0;x<w;x++){
      rough=rough*.83+rand()*2-1;
      const y=Math.round(line(points,x)+rough);
      box(x,y,1,h-y,base);
      if(light){
        const facing=line(points,Math.max(0,x-2)) > line(points,Math.min(w,x+2));
        const cut=Math.max(0,13+7*Math.sin(x*.2)+5*Math.sin(x*.52)+rough*4);
        if(facing)box(x,y,1,cut+6,light);
        if(y<76+Math.sin(x*.45)*3+rough*2)
          box(x,y,1,Math.max(1,(77-y)*.5+(facing?cut*.4:0)+rough),facing?snow:light);
      }
    }
  }
  ridge([[0,120],[290,90],[320,71],[352,89],[385,56],[416,82],[431,72],[451,86],[486,59],[530,88],[581,49],[601,65]],night?'#6c5fa6':'#c7a5e3');
  ridge([[0,135],[283,109],[330,87],[345,92],[373,70],[411,99],[424,91],[437,96],[477,66],[490,72],[522,37],[545,58],[552,55],[585,85],[601,80]],night?'#514991':'#9681dc',night?'#8e83cd':'#c6b4fb',night?'#e2d9ff':'#fff2fa');
  ridge([[0,142],[305,125],[348,86],[363,81],[406,105],[450,111],[500,82],[523,88],[575,67],[601,81]],night?'#393478':'#7162be');
  function pine(x,y,size,color) {
    box(x-1,y-size,2,size+2,color);
    for(let j=1;j<size*.87;j++){
      const r=Math.floor(j*.23*(.6+(j%5)/9));
      box(x-r,y-size+j,2*r+1,1,color);
    }
  }
  function forest(points,color,scale){
    ridge(points,color);
    for(let x=285;x<w;x+=3+Math.floor(rand()*4))pine(x,line(points,x)+3,scale*(.25+rand()*.8),color);
  }
  forest([[0,180],[305,133],[349,102],[386,114],[428,126],[493,109],[552,95],[601,83]],night?'#292563':'#51449e',15);
  forest([[0,210],[336,151],[362,122],[402,133],[464,141],[501,126],[563,112],[601,96]],night?'#14133d':'#302767',27);
  pine(588,113,49,'#251d58');pine(570,122,36,'#251d58');
  // Summit flag
  box(521,17,2,21,'#423875');
  for(let j=0;j<16;j++)box(523+j,17+Math.sin(j*.44),1,9-Math.max(0,j-11),j<7?'#ff735e':'#ee513f');
}
