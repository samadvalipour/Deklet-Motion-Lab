import { makeClip } from './animation-timeline.js';
const peekaboo=makeClip("peekaboo",{"en":"Peekaboo","fa":"قایم‌باشک"},7.2,"Travel to the left stage edge, duck, peek, duck and reveal before returning.",[[0,"approach edge"],[2,"hide"],[2.65,"peek"],[3.35,"hide again"],[4.05,"reveal"],[5.1,"return"],[6.8,"settle"]],{"x":[[2,-200],[2.65,-165],[3.35,-200],[4.05,-142],[5.1,-130],[6.8,0]],"y":[[2,12],[2.65,-8],[3.35,12],[4.05,-18],[5.1,-14]],"rotation":[[2,-0.22],[2.65,0.24],[3.35,-0.22],[4.05,0.25]],"stretch":[[2,-0.09],[2.65,0.06],[3.35,-0.09],[4.05,0.11]],"g1":[[2,0.6],[2.65,-0.3],[3.35,0.6],[4.05,-0.3]],"expression":[[0,4],[2,0],[2.65,4],[3.35,0],[4.05,1],[6.8,0]]});
peekaboo.stageEdge='left';
export { peekaboo };
