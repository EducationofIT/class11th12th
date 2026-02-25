import { initializeApp } from
"https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";

import {
getDatabase,
ref,
push,
set,
onChildAdded,
onChildChanged,
onChildRemoved,
remove,
update
}
from
"https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js";


// FIREBASE CONFIG
const firebaseConfig = {

apiKey: "AIzaSyAE5rQl0HyT3M7z_Bbai62UBN2-yXjn6D4",
authDomain: "chatapp-e2f26.firebaseapp.com",
databaseURL: "https://chatapp-e2f26-default-rtdb.firebaseio.com",
projectId: "chatapp-e2f26"

};


const app = initializeApp(firebaseConfig);
const db = getDatabase(app);


// VARIABLES
let username = "";
let chatID = "";


// JOIN CHAT FUNCTION
window.joinChat = function(){

username =
document.getElementById("username").value.trim();

chatID =
document.getElementById("chat-id").value.trim();

if(!username || !chatID){

alert("Enter username and chat ID");

return;

}


// SHOW CHAT UI
document.getElementById("setup").style.display="none";
document.getElementById("chat").style.display="flex";


loadMessages();

};



// SEND MESSAGE
window.sendMessage = function(){

const input =
document.getElementById("message");

const file =
document.getElementById("imageInput").files[0];

if(!input.value && !file) return;


if(file){

const reader = new FileReader();

reader.onload = ()=>{

saveMessage(input.value, reader.result);

};

reader.readAsDataURL(file);

}
else{

saveMessage(input.value,"");

}

input.value="";

};



// SAVE MESSAGE
function saveMessage(text,image){

const msgRef =
push(ref(db,"chats/"+chatID));

set(msgRef,{

user:username,
text:text,
image:image,
time:new Date().toLocaleTimeString([],{
hour:"2-digit",
minute:"2-digit"
}),
id:msgRef.key

});

}



// LOAD MESSAGE
function loadMessages(){

const messages =
document.getElementById("messages");


onChildAdded(ref(db,"chats/"+chatID),(snap)=>{

const data=snap.val();

const div=document.createElement("div");

div.className =
"msg "+(data.user===username?"me":"other");

div.id=data.id;

div.innerHTML=createMessageHTML(data);

messages.appendChild(div);

messages.scrollTop=messages.scrollHeight;

});


onChildChanged(ref(db,"chats/"+chatID),(snap)=>{

const data=snap.val();

const existing=document.getElementById(data.id);

if(existing){

existing.innerHTML=createMessageHTML(data);

}

});


onChildRemoved(ref(db,"chats/"+chatID),(snap)=>{

const el=document.getElementById(snap.key);

if(el) el.remove();

});

}



// HTML TEMPLATE
function createMessageHTML(data){

return `

<div class="bubble">

${data.text||""}

${data.image?
`<br><img src="${data.image}" width="150">`
:""}

<div class="time">${data.time}</div>

${data.user===username?`

<button onclick="editMsg('${data.id}')">
Edit
</button>

<button onclick="deleteMsg('${data.id}')">
Delete
</button>

`:""}

</div>

`;

}



// DELETE
window.deleteMsg=function(id){

remove(ref(db,"chats/"+chatID+"/"+id));

};



// EDIT
window.editMsg=function(id){

const newText=prompt("Edit message:");

if(newText){

update(ref(db,"chats/"+chatID+"/"+id),{

text:newText

});

}

};