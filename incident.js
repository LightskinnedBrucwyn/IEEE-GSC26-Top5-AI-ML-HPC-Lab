// Keyframes are illustrative rolling-window summaries, not scheduler measurements.
export const chapters = [
 [0,'Normal','N-05 is serving a steady workload.'],
 [12,'Pressure','N-05 memory use rises as telemetry drops out.'],
 [24,'Outage','N-05 goes offline. Work shifts to N-04 and N-06.'],
 [36,'Spillover','N-04 and N-06 pass excess work to N-01 and N-09.'],
 [48,'Recovery','N-05 returns. The cluster starts rebalancing.'],
 [60,'Stable','The backlog clears and all nine racks return to baseline.']
];
const base=[[25,40,1],[65,60,2],[50,40,2],[45,45,1],[35,40,0],[40,50,1],[45,30,0],[50,55,2],[35,55,1]];
const load={
 4:[base[4],[70,80,4],[95,95,8],[95,95,8],[60,75,3],base[4]],
 3:[base[3],base[3],base[3],[90,95,7],[75,75,4],base[3]],
 5:[base[5],base[5],base[5],[95,90,8],[80,75,3],base[5]],
 0:[base[0],base[0],base[0],base[0],[80,85,6],base[0]],
 8:[base[8],base[8],base[8],base[8],[85,90,5],base[8]]
};
export function snapshot(minute){
 const step=Math.min(4,Math.floor(minute/12)), f=minute/12-step;
 return base.map((row,i)=>row.map((v,j)=>{
  if(!load[i])return v;
  if(i===4&&minute>=24&&minute<48)return lastOnline[j];
  const unit=j===2?1:5;
  return unit*Math.round(((1-f)*load[i][step][j]+f*load[i][step+1][j])/unit);
 }));
}

// The outage starts at minute 24. Keep the last observed inputs until recovery.
const lastOnline = snapshot(23)[4];
