const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

let currentKey = API_KEY;

const models = [
"gemini-1.5-flash",
"gemini-2.0-flash",
"gemini-1.5-pro",
"gemini-2.5-flash",
"gemini-2.5-flash-lite"
];

const chat = document.getElementById("chat");
const prompt = document.getElementById("prompt");

document.getElementById("send").onclick = sendMessage;

async function sendMessage() {

  const text = prompt.value;
  if(!text) return;

  addMsg(text, "user");

  let response = await callGemini(text);

  addMsg(response, "ai");

  speak(response);

  prompt.value="";
}

function addMsg(text, role){
  const div = document.createElement("div");
  div.className = "msg " + role;
  div.innerHTML = marked.parse(text);
  chat.appendChild(div);
  Prism.highlightAll();
}

async function callGemini(text){

  for (let model of models){

    try{

      const res = await fetch(`https://generativelanguage.googleapis.com/v1/models/${model}:generateContent?key=${currentKey}`,{
        method:"POST",
        headers:{ "Content-Type":"application/json" },
        body: JSON.stringify({
          contents:[{ parts:[{ text }] }]
        })
      });

      if(res.status === 403 || res.status === 429){
        throw new Error("quota");
      }

      const data = await res.json();

      return data.candidates[0].content.parts[0].text;

    }catch(e){
      console.log("fallback ->", model);
    }
  }

  openModal();
  return "⚠️ Error de API";
}

function openModal(){
  document.getElementById("modal").style.display="block";
}

document.getElementById("saveKey").onclick = ()=>{
  currentKey = document.getElementById("newKey").value;
  document.getElementById("modal").style.display="none";
};


// 🔊 VOZ
function speak(text){

  const synth = window.speechSynthesis;
  synth.cancel();

  let parts = text.split(/[.!?]/);

  parts.forEach(p=>{
    let u = new SpeechSynthesisUtterance(p);
    synth.speak(u);
  });
}