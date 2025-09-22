// Firestore Initialization

// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-app.js";
import { getFirestore, collection, getDocs, query, setDoc, doc, updateDoc } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-firestore.js";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
apiKey: "AIzaSyBPOEsyUu69SkXT307kyuiCOJZNZtRnN0U",
authDomain: "sumerge-task-3-to-do.firebaseapp.com",
projectId: "sumerge-task-3-to-do",
storageBucket: "sumerge-task-3-to-do.firebasestorage.app",
messagingSenderId: "1084890249394",
appId: "1:1084890249394:web:ccbcca880dccf17ac931ab"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);


/*================================================================================================*/

// Task Class
class Task{
    constructor(title, priority){
        this.title = title;
        this.priority = priority;
    }
}

let completedTasks = [];
let pendingTasks = [];

// Retrieve Data
const q = query(collection(db, "Tasks"));

const querySnapshot = await getDocs(q);
querySnapshot.forEach((doc) => {
  if(doc.data().Completed){
    completedTasks.push(new Task(doc.data().Title, doc.data().Priority));
  }
  else{
    pendingTasks.push(new Task(doc.data().Title, doc.data().Priority));
  }
});

// Render Tasks Function
function rerenderTasks(){
    document.getElementById("pendingTasks").innerHTML = "";
    document.getElementById("completedTasks").innerHTML = "";

    let pendingHTML = "";
    for(let i = 0; i < pendingTasks.length; i++){
        pendingHTML += "<form id='" + pendingTasks[i].title + "'><li class='list-group-item' id='pendingTask" + i + "'><div class='row justify-content-center'><div class='col-10'>" + pendingTasks[i].title + "</div><div class='col-2'><button class='btn btn-primary justify-content-end' type='submit' id='btn-" + pendingTasks[i].title + "'><i class='fa-solid fa-circle-check'></i></button></div></div></li></form>";
    }
    document.getElementById("pendingTasks").innerHTML = pendingHTML;

    for(let i = 0; i < pendingTasks.length; i++){
        let task = pendingTasks[i];
        let formEl = document.getElementById(task.title);
        if (!formEl) continue;
        formEl.addEventListener("submit", async function(event) {
            event.preventDefault();
            let compTask = pendingTasks.splice(pendingTasks.findIndex(t => t.title == task.title),1)[0];
            const completedTask = await doc(db, "Tasks", compTask.title);
            await updateDoc(completedTask, {
            Completed: true
            });
            completedTasks.push(compTask);
            let el = document.getElementById(compTask.title);
            if (el) el.remove();
            document.getElementById("completedTasks").innerHTML += "<li class='list-group-item' id='completedTask" + (completedTasks.length - 1) + "'>" + compTask.title + "</li>";
            
            // rerenderTasks();
        });
    }

    for(let i = 0; i < completedTasks.length; i++){
        document.getElementById("completedTasks").innerHTML += "<li class='list-group-item' id='completedTask" + i + "'>" + completedTasks[i].title + "</li>";
    }
}

// Initial Rendering of Tasks
rerenderTasks();

// Add Task Function
document.getElementById("addTaskForm").addEventListener("submit", function(event){
    event.preventDefault();
    let title = document.getElementById('title').value;
    let priority = document.getElementById('priority').value;
    if (searchArray(pendingTasks, title) || searchArray(completedTasks, title)){
        alert("A task with this title already exists!");
        return;
    }
    setDoc(doc(db, "Tasks", title), {Title: title, Priority: priority, Completed: false});
    pendingTasks.push(new Task(title, priority));
    let task = pendingTasks[pendingTasks.length - 1];
    // append without rebuilding whole innerHTML (preserve existing listeners)
    document.getElementById("pendingTasks").insertAdjacentHTML("beforeend", "<form id='" + task.title + "'><li class='list-group-item' id='pendingTask" + (pendingTasks.length - 1) + "'><div class='row justify-content-center'><div class='col-10'>" + task.title + "</div><div class='col-2'><button class='btn btn-primary justify-content-end' type='submit' id='btn-" + task.title + "'><i class='fa-solid fa-circle-check'></i></button></div></div></li></form>");
    document.getElementById(task.title).addEventListener("submit", function(event) {
            event.preventDefault();
            let compTask = pendingTasks.splice(pendingTasks.findIndex(t => t.title == task.title ),1)[0];
            const completedTask = doc(db, "Tasks", compTask.title);
            updateDoc(completedTask, {
            Completed: true
            });
            completedTasks.push(compTask);
            let el = document.getElementById(compTask.title);
            if (el) el.remove();
            document.getElementById("completedTasks").innerHTML += "<li class='list-group-item' id='completedTask" + (completedTasks.length - 1) + "'>" + compTask.title + "</li>";
            
            // rerenderTasks();
        });
    this.reset();
    // rerenderTasks();
});



// Filter Pending Tasks
document.getElementById("filterPendingTasks").addEventListener("submit", function(event){
    event.preventDefault();
    let pendingFilterPriority = document.getElementById("pendingFilterPriority").value; 
    if(pendingFilterPriority == 0){
        rerenderTasks();
    }
    else{
        const container = document.getElementById("pendingTasks");
        let pendingHTML = "";
        const shown = [];
        for(let i = 0; i < pendingTasks.length; i++){
            if(pendingTasks[i].priority == pendingFilterPriority){
                pendingHTML += "<form id='" + pendingTasks[i].title + "'><li class='list-group-item' id='pendingTask" + i + "'><div class='row justify-content-center'><div class='col-10'>" + pendingTasks[i].title + "</div><div class='col-2'><button class='btn btn-primary justify-content-end' type='submit' id='btn-" + pendingTasks[i].title + "'><i class='fa-solid fa-circle-check'></i></button></div></div></li></form>";
                shown.push(pendingTasks[i]);
            }
        }
        container.innerHTML = pendingHTML;
        // attach listeners for shown tasks
        for(let j = 0; j < shown.length; j++){
            let task = shown[j];
            let formEl = document.getElementById(task.title);
            if (!formEl) continue;
            formEl.addEventListener("submit", async function(event) {
                event.preventDefault();
                let idx = pendingTasks.findIndex(t => t.title == task.title);
                if (idx === -1) return;
                let taskToComplete = pendingTasks.splice(idx,1)[0];
                const completedTask = await doc(db, "Tasks", taskToComplete.title);
                await updateDoc(completedTask, {
                Completed: true
                });
                completedTasks.push(taskToComplete);
                document.getElementById("completedTasks").innerHTML += "<li class='list-group-item' id='completedTask" + (completedTasks.length - 1) + "'>" + taskToComplete.title + "</li>";
                let el = document.getElementById(taskToComplete.title);
                if (el) el.remove();
                // rerenderTasks();
            });
        }
    }
});

// Filter Completed Tasks
document.getElementById("filterCompletedTasks").addEventListener("submit", function(event){
    event.preventDefault();
    let completedFilterPriority = document.getElementById("completedFilterPriority").value; 
    if(completedFilterPriority == 0){
        rerenderTasks();
    }
    else{
        document.getElementById("completedTasks").innerHTML = "";
        for(let i = 0; i < completedTasks.length; i++){
            if(completedTasks[i].priority == completedFilterPriority){
                document.getElementById("completedTasks").innerHTML += "<li class='list-group-item' id='completedTask" + i + "'>" + completedTasks[i].title + "</li>";
            }
        }
    }
});

// Search Pending Tasks
document.getElementById("searchPendingTasks").addEventListener("submit", function(event){
    event.preventDefault();
    let pendingSearch = document.getElementById("pendingSearch").value; 
    const container = document.getElementById("pendingTasks");
    let pendingHTML = "";
    const shown = [];
    for(let i = 0; i < pendingTasks.length; i++){
        if (pendingTasks[i].title.toLowerCase().includes(pendingSearch)){
            pendingHTML += "<form id='" + pendingTasks[i].title + "'><li class='list-group-item' id='pendingTask" + i + "'><div class='row justify-content-center'><div class='col-10'>" + pendingTasks[i].title + "</div><div class='col-2'><button class='btn btn-primary justify-content-end' type='submit' id='btn-" + pendingTasks[i].title + "'><i class='fa-solid fa-circle-check'></i></button></div></div></li></form>";
            shown.push(pendingTasks[i]);
        }
    }
    container.innerHTML = pendingHTML;
    for(let j = 0; j < shown.length; j++){
        let task = shown[j];
        let formEl = document.getElementById(task.title);
        if (!formEl) continue;
        formEl.addEventListener("submit", async function(event) {
            event.preventDefault();
            let idx = pendingTasks.findIndex(t => t.title == task.title);
            if (idx === -1) return;
            let taskToComplete = pendingTasks.splice(idx,1)[0];
            const completedTask = await doc(db, "Tasks", taskToComplete.title);
            await updateDoc(completedTask, {
            Completed: true
            });
            completedTasks.push(taskToComplete);
            document.getElementById("completedTasks").innerHTML += "<li class='list-group-item' id='completedTask" + (completedTasks.length - 1) + "'>" + taskToComplete.title + "</li>";
            let el = document.getElementById(taskToComplete.title);
            if (el) el.remove();
        });
    }
});

// Search Completed Tasks
document.getElementById("searchCompletedTasks").addEventListener("submit", function(event){
    event.preventDefault();
    let completedSearch = document.getElementById("completedSearch").value; 
    document.getElementById("completedTasks").innerHTML = "";
    for(let i = 0; i < completedTasks.length; i++){
        if (completedTasks[i].title.toLowerCase().includes(completedSearch)){
            document.getElementById("completedTasks").innerHTML += "<li class='list-group-item' id='completedTask" + i + "'>" + completedTasks[i].title + "</li>";
        }
    }
});

function searchArray(arr, title){
    for (let i = 0; i < arr.length; i++){
        if(arr[i].title == title){
            return true
        }
    }
    return false;
}
