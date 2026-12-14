// Camera-independent collision and navigation. Coordinates are shared world metres.
export function createNavigator({ obstacles, getDoor }) {
  const CELL = .25, COLS = 39, ROWS = 115, RADIUS = .24;
  const point = i => ({x:-4.75+(i%COLS)*CELL,z:-24.75+Math.floor(i/COLS)*CELL});
  function blocked(x,z) {
    const room = x>-5&&x<5&&z>-4&&z<4;
    const hall = x>.6&&x<3.4&&z>-21.6&&z<-3.7;
    const end = x>-3.4&&x<3.4&&z>-25&&z<-21.3;
    if (!room&&!hall&&!end) return true;
    for (const o of obstacles) if (Math.abs(x-o.x)<o.w/2+RADIUS&&Math.abs(z-o.z)<o.d/2+RADIUS) return true;
    const door = getDoor();
    if (Math.abs(z+4)<.26+RADIUS&&x>1&&x<3&&(!door.open||door.angle>-1.3)) return true;
    // The rotating leaf itself remains solid, even after the doorway is open.
    const dx=x-1.1,dz=z+4,c=Math.cos(door.angle),s=Math.sin(door.angle);
    const localX=c*dx-s*dz,localZ=s*dx+c*dz;
    return localX>-RADIUS&&localX<1.8+RADIUS&&Math.abs(localZ)<.065+RADIUS;
  }
  function findPath(startPosition,destination) {
    const occupancy = new Uint8Array(COLS*ROWS);
    let start=-1,end=-1,startDistance=Infinity,endDistance=Infinity;
    for(let i=0;i<occupancy.length;i++) {
      const p=point(i); occupancy[i]=blocked(p.x,p.z)?1:0;
      if(occupancy[i])continue;
      const ds=(p.x-startPosition.x)**2+(p.z-startPosition.z)**2;
      const de=(p.x-destination.x)**2+(p.z-destination.z)**2;
      if(ds<startDistance){startDistance=ds;start=i;}
      if(de<endDistance){endDistance=de;end=i;}
    }
    // Never snap a click across a wall or into an unrelated nearby room.
    if(start<0||end<0||startDistance>.16||endDistance>.16)return [];
    const open=[start],closed=new Set(),came=new Map(),g=new Map([[start,0]]),f=new Map([[start,0]]),goal=point(end);
    while(open.length) {
      let best=0;for(let i=1;i<open.length;i++)if(f.get(open[i])<f.get(open[best]))best=i;
      const current=open.splice(best,1)[0];
      if(current===end){const result=[];let at=end;while(at!==start){result.unshift(point(at));at=came.get(at);}return result.length?result:[point(end)];}
      closed.add(current);
      const cx=current%COLS,cz=Math.floor(current/COLS);
      for(const [dx,dz]of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
        const nx=cx+dx,nz=cz+dz;if(nx<0||nx>=COLS||nz<0||nz>=ROWS)continue;
        const next=nz*COLS+nx;if(closed.has(next)||occupancy[next])continue;
        if(dx&&dz&&(occupancy[current+dx]||occupancy[current+dz*COLS]))continue;
        const score=g.get(current)+Math.hypot(dx,dz);if(score>=(g.get(next)??Infinity))continue;
        const p=point(next);came.set(next,current);g.set(next,score);f.set(next,score+Math.hypot(p.x-goal.x,p.z-goal.z)/CELL);
        if(!open.includes(next))open.push(next);
      }
    }
    return [];
  }
  return {blocked,findPath};
}
