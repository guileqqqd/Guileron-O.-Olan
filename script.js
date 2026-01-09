/* ========== TEXTS ========== */
const easyTexts = [
  "The cat sat on the mat.","Typing is fun and easy.","Practice makes perfect.",
  "Dogs run fast.","I like typing.","Keep your hands steady.",
  "This is simple typing.","Short words are easy.","Learning typing helps.",
  "Start slow and steady."
];
const mediumTexts = [
  "Typing fast improves productivity and focus.","JavaScript makes web pages interactive.",
  "Consistent practice improves typing speed.","Accuracy is more important than speed.",
  "Coding requires patience and logic.","Developers write code daily.",
  "Practice typing every day.","Web development needs typing skill.",
  "Speed improves with time.","Errors slow you down."
];
const hardTexts = [
  "Professional developers rely on accuracy and speed when writing complex code.",
  "Typing efficiency significantly impacts real world programming productivity.",
  "Advanced typing requires focus precision and muscle memory.",
  "Complex systems demand careful attention to every keystroke.",
  "Software engineering requires both speed and correctness.",
  "Large applications are built with consistent typing habits.",
  "Debugging code requires patience and accuracy.",
  "Mastering typing improves overall programming performance.",
  "Efficient workflows reduce development time.",
  "Professional skills grow through discipline."
];

/* ========== DOM ========== */
const textDisplay = document.getElementById("textDisplay");
const input = document.getElementById("input");
const timeEl = document.getElementById("time");
const wpmEl = document.getElementById("wpm");
const accuracyEl = document.getElementById("accuracy");
const progressEl = document.getElementById("progress");
const leaderList = document.getElementById("leaderList");
const difficultySelect = document.getElementById("difficulty");
const usernameInput = document.getElementById("username");
const scoreboard = document.getElementById("scoreboard");
const nextBtn = document.getElementById("nextBtn");
const recommendationEl = document.getElementById("recommendation");

const keySound = document.getElementById("keySound");
const finishSound = document.getElementById("finishSound");

let time = 30;
let timer = null;
let started = false;
let texts = [];
let currentIndex = 0;
let currentText = "";
let totalWpm = 0;
let totalAccuracy = 0;

/* ====== UTILS ====== */
function shuffle(arr){for(let i=arr.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]];}}

/* ====== SETUP TEXTS ====== */
function setupTexts(){
  const username = usernameInput.value.trim() || "Guest";
  localStorage.setItem("username", username);

  texts = [...(
    difficultySelect.value==="easy"?easyTexts:
    difficultySelect.value==="medium"?mediumTexts:hardTexts
  )];
  shuffle(texts);
  currentIndex=0;
  totalWpm=0;
  totalAccuracy=0;
}

/* ====== LOAD TEXT ====== */
function loadText(){
  time=30; started=false;
  input.value=""; input.disabled=false;
  timeEl.innerText=time;
  wpmEl.innerText=0; accuracyEl.innerText=0;
  progressEl.innerText=`${currentIndex+1} / 10`;

  currentText=texts[currentIndex];
  textDisplay.innerHTML="";
  currentText.split("").forEach(c=>{const span=document.createElement("span");span.innerText=c;textDisplay.appendChild(span);});
}

/* ====== TIMER ====== */
function updateTime(){
  time--; timeEl.innerText=time;
  if(time===0) completeSample();
}

/* ====== COMPLETE SAMPLE ====== */
function completeSample(){
  clearInterval(timer); timer=null;
  input.disabled=true;
  finishSound.play();

  totalWpm+=Number(wpmEl.innerText);
  totalAccuracy+=Number(accuracyEl.innerText);

  currentIndex++;
  if(currentIndex<10){setTimeout(loadText,800);}
  else{finishSession();}
}

/* ====== INPUT ====== */
input.addEventListener("input", ()=>{
  if(!usernameInput.value.trim()){alert("Enter nickname first!");input.value=""; return;}

  if(!started){started=true; timer=setInterval(updateTime,1000);}
  keySound.currentTime=0; keySound.play();

  const typed=input.value.split("");
  const spans=textDisplay.querySelectorAll("span");
  let correct=0;

  spans.forEach((s,i)=>{if(!typed[i])s.className="";else if(typed[i]===s.innerText){s.className="correct";correct++;}else s.className="incorrect";});

  const elapsed=30-time;
  const wpm=elapsed>0?Math.round(((typed.length/5)/elapsed)*60):0;
  wpmEl.innerText=wpm;
  accuracyEl.innerText=typed.length?Math.round((correct/typed.length)*100):0;

  if(typed.length===currentText.length){completeSample();}
});

/* ====== SESSION END ====== */
function finishSession(){
  const avgWpm=Math.round(totalWpm/10);
  const avgAcc=Math.round(totalAccuracy/10);
  saveLeader(avgWpm,avgAcc); renderLeaders();

  textDisplay.innerHTML="🏁 Challenge Complete!";
  input.disabled=true;
}

/* ====== LEADERBOARD ====== */
function saveLeader(wpm,acc){
  const name=localStorage.getItem("username")||"Guest";
  const leaders=JSON.parse(localStorage.getItem("leaders")||"[]");
  leaders.push({name,wpm,acc});
  leaders.sort((a,b)=>b.wpm-b.wpm);
  localStorage.setItem("leaders",JSON.stringify(leaders.slice(0,5)));
}

function renderLeaders(){
  const leaders=JSON.parse(localStorage.getItem("leaders")||"[]");
  leaderList.innerHTML="";
  leaders.forEach((l,i)=>{const li=document.createElement("li");li.innerText=`#${i+1} 👤 ${l.name} — ⚡ ${l.wpm} WPM | 🎯 ${l.acc}%`;leaderList.appendChild(li);});
}

/* ====== NEXT BUTTON ====== */
nextBtn.addEventListener("click",loadText);

/* ====== DIFFICULTY CHANGE ====== */
difficultySelect.addEventListener("change",()=>{setupTexts();loadText();});

/* ====== INIT ====== */
usernameInput.value=localStorage.getItem("username")||"";
setupTexts();
loadText();
renderLeaders();
