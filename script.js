/* Railway Interlocking Simulator - Professional Edition
   Author: MXDEAN
*/

let currentRoute = null;
let trainRunning = false;
let trainStep = 0;
let trainSpeed = 800;
let failureMode = false;

const points = {
  P12:{position:"N",locked:false},
  P13:{position:"N",locked:false}
};

const ROUTES = {
  MAIN:{
    name:"MAIN",
    path:["tc10","tcd","tc11"],
    coords:[
      {x:180,y:300},{x:350,y:300},{x:520,y:300},
      {x:700,y:300},{x:900,y:300},{x:1100,y:300}
    ],
    p12:"N", p13:"N"
  },
  LOOP:{
    name:"LOOP",
    path:["tc10","tcf","tce","tcg","tc11"],
    coords:[
      {x:180,y:300},{x:350,y:300},
      {x:520,y:220},{x:650,y:180},
      {x:800,y:180},{x:930,y:220},
      {x:1100,y:300}
    ],
    p12:"R", p13:"R"
  }
};

function gid(id){ return document.getElementById(id); }

function log(msg){
  const box=gid("eventLog");
  const t=new Date().toLocaleTimeString();
  box.innerHTML += "["+t+"] "+msg+"<br>";
  box.scrollTop=box.scrollHeight;
}

function updateClock(){
  if(gid("clock"))
    gid("clock").innerHTML=new Date().toLocaleTimeString();
}
setInterval(updateClock,1000);

function setSignal(aspect){
  ["sigT3","sigN4"].forEach(id=>{
    gid(id).setAttribute("class",
      aspect==="GREEN"?"signalGreen":
      aspect==="YELLOW"?"signalYellow":"signalRed");
  });
  if(gid("sigT3Txt")) gid("sigT3Txt").innerHTML=aspect;
  if(gid("sigN4Txt")) gid("sigN4Txt").innerHTML=aspect;
}

function clearTracks(){
  ["tc10","tcd","tc11","tcf","tce","tcg"].forEach(id=>{
    gid(id).classList.remove("route","occupied","failed");
  });
}

function togglePoint12(){
  if(points.P12.locked){ log("P12 LOCKED"); return; }
  points.P12.position = points.P12.position==="N"?"R":"N";
  gid("p12Status").innerHTML =
    points.P12.position==="N"?"NORMAL":"REVERSE";
  log("P12 "+points.P12.position);
}

function togglePoint13(){
  if(points.P13.locked){ log("P13 LOCKED"); return; }
  points.P13.position = points.P13.position==="N"?"R":"N";
  gid("p13Status").innerHTML =
    points.P13.position==="N"?"NORMAL":"REVERSE";
  log("P13 "+points.P13.position);
}

function lockPoints(){
  points.P12.locked=true;
  points.P13.locked=true;
}

function unlockPoints(){
  points.P12.locked=false;
  points.P13.locked=false;
}

function setMainRoute(){
  if(currentRoute) return log("ROUTE ACTIVE");
  if(points.P12.position!=="N" || points.P13.position!=="N")
    return log("POINT DETECTION FAILED");

  currentRoute=ROUTES.MAIN;
  currentRoute.path.forEach(tc=>gid(tc).classList.add("route"));
  lockPoints();
  setSignal("GREEN");
  gid("routeDisplay").innerHTML="MAIN";
  log("MAIN ROUTE SET");
}

function setLoopRoute(){
  if(currentRoute) return log("ROUTE ACTIVE");
  if(points.P12.position!=="R" || points.P13.position!=="R")
    return log("POINT DETECTION FAILED");

  currentRoute=ROUTES.LOOP;
  currentRoute.path.forEach(tc=>gid(tc).classList.add("route"));
  lockPoints();
  setSignal("GREEN");
  gid("routeDisplay").innerHTML="LOOP";
  log("LOOP ROUTE SET");
}

function occupyTrack(tc){
  currentRoute.path.forEach(t=>{
    gid(t).classList.remove("occupied");
  });
  gid(tc).classList.add("occupied");
}

function releaseRoute(){
  clearTracks();
  unlockPoints();
  setSignal("RED");
  currentRoute=null;
  trainRunning=false;
  trainStep=0;
  gid("routeDisplay").innerHTML="NONE";
  gid("train").setAttribute("visibility","hidden");
  log("ROUTE RELEASED");
}

function animateTrain(){
  if(!trainRunning || !currentRoute) return;

  const train=gid("train");
  const path=currentRoute.coords;

  if(trainStep>=path.length){
    releaseRoute();
    return;
  }

  train.setAttribute(
    "transform",
    "translate("+path[trainStep].x+","+path[trainStep].y+")"
  );

  let tc;

  if(currentRoute.name==="MAIN"){
    if(trainStep<=1) tc="tc10";
    else if(trainStep<=4) tc="tcd";
    else tc="tc11";
  } else {
    if(trainStep<=1) tc="tc10";
    else if(trainStep<=2) tc="tcf";
    else if(trainStep<=4) tc="tce";
    else if(trainStep<=5) tc="tcg";
    else tc="tc11";
  }

  occupyTrack(tc);
  log("TRAIN OCCUPIED "+tc.toUpperCase());

  trainStep++;
  setTimeout(animateTrain,trainSpeed);
}

function startTrain(){
  if(!currentRoute) return log("SET ROUTE FIRST");
  if(trainRunning) return;

  trainRunning=true;
  gid("train").setAttribute("visibility","visible");

  gid("trainId").innerHTML =
    "TRN-"+Math.floor(Math.random()*900+100);

  log("TRAIN DEPARTED");
  animateTrain();
}

function cancelRoute(){
  if(trainRunning) return log("TRAIN ON ROUTE");
  releaseRoute();
}

function failTrack(tc="tc10"){
  gid(tc).classList.add("failed");
  log(tc.toUpperCase()+" FAILURE");
}

function failPoint(point="P12"){
  log(point+" FAILURE");
}

function setSpeed(ms){
  trainSpeed=ms;
  if(gid("speed"))
    gid("speed").innerHTML=Math.round(32000/ms)+" km/h";
}

window.onload=function(){
  updateClock();
  setSignal("RED");
  log("SYSTEM INITIALIZED");
};
