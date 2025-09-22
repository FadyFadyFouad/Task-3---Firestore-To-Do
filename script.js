// Firestore Initialization
//todo re-rendering the FE over and over is not efficient also the way complete task is done is not working properly i think due to async issues


// Import the functions you need from the SDKs you need
import {initializeApp} from "https://www.gstatic.com/firebasejs/12.2.1/firebase-app.js";
import {
    getFirestore,
    collection,
    getDocs,
    query,
    setDoc,
    doc,
    updateDoc
} from "https://www.gstatic.com/firebasejs/12.2.1/firebase-firestore.js";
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
class Task {
    constructor(title, priority) {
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
    if (doc.data().Completed) {
        completedTasks.push(new Task(doc.data().Title, doc.data().Priority));
    } else {
        pendingTasks.push(new Task(doc.data().Title, doc.data().Priority));
    }
});

// Complete Task Function (moves task from pending to completed)
//todo does not save in firebase!

function completeTask(i) {
    let task = pendingTasks.splice(i, 1);
    const completedTask = doc(db, "Tasks", task[i].title);
    // Set the "capital" field of the city 'DC'
    console.log("Updating Task: " + task[i].title);
    updateDoc(completedTask, {
        Completed: true
    });
    completedTasks.push(task[i]);

    console.log("Here!!")
    rerenderTasks();
}

// Render Tasks Function
function rerenderTasks() {
    document.getElementById("pendingTasks").innerHTML = "";
    document.getElementById("completedTasks").innerHTML = "";
    for (let i = 0; i < pendingTasks.length; i++) {
        document.getElementById("pendingTasks").innerHTML += "<form id='" + pendingTasks[i].title + "'><li class='list-group-item' id='pendingTask" + i + "'><div class='row justify-content-center'><div class='col-10'>" + pendingTasks[i].title + "</div><div class='col-2'><button class='btn btn-primary justify-content-end' type='submit' id='btn-" + pendingTasks[i].title + "'><i class='fa-solid fa-circle-check'></i></button></div></div></li></form>";
        document.getElementById(pendingTasks[i].title).addEventListener("submit", function (event) {
            let task = pendingTasks.splice(i, 1);
            const completedTask = doc(db, "Tasks", task[i].title);
            // Set the "capital" field of the city 'DC'
            updateDoc(completedTask, {
                Completed: true
            });
            completedTasks.push(task[i]);
            rerenderTasks();
        });
    }

    for (let i = 0; i < completedTasks.length; i++) {
        document.getElementById("completedTasks").innerHTML += "<li class='list-group-item' id='completedTask" + i + "'>" + completedTasks[i].title + "</li>";
    }
}

// Initial Rendering of Tasks
rerenderTasks();

// Add Task Function
document.getElementById("addTaskForm").addEventListener("submit", async function (event) {
    event.preventDefault();
    let title = document.getElementById('title').value;
    let priority = document.getElementById('priority').value;
    if (searchArray(pendingTasks, title) || searchArray(completedTasks, title)) {
        alert("A task with this title already exists!");
        return;
    }
    await setDoc(doc(db, "Tasks", title), {Title: title, Priority: priority, Completed: false});
    pendingTasks.push(new Task(title, priority));

    //Note to self: Reset form fields after submitting the form
    title = document.getElementById('title').value = "";
    priority = document.getElementById('priority').value = 1;
    rerenderTasks();
});


// Filter Pending Tasks
document.getElementById("filterPendingTasks").addEventListener("submit", function (event) {
    event.preventDefault();
    let pendingFilterPriority = document.getElementById("pendingFilterPriority").value;
    if (pendingFilterPriority == 0) {
        rerenderTasks();
    } else {
        document.getElementById("pendingTasks").innerHTML = "";
        for (let i = 0; i < pendingTasks.length; i++) {
            if (pendingTasks[i].priority == pendingFilterPriority) {
                document.getElementById("pendingTasks").innerHTML += "<li class='list-group-item' id='pendingTask" + i + "'><div class='row justify-content-center'><div class='col-10'>" + pendingTasks[i].title + "</div><div class='col-2'><button class='btn btn-primary justify-content-end' type='submit' onclick='completeTask(i)'><i class='fa-solid fa-circle-check'></i></button></div></div></li>";
            }
        }
    }
});

// Filter Completed Tasks
document.getElementById("filterCompletedTasks").addEventListener("submit", function (event) {
    event.preventDefault();
    let completedFilterPriority = document.getElementById("completedFilterPriority").value;
    if (completedFilterPriority == 0) {
        rerenderTasks();
    } else {
        document.getElementById("completedTasks").innerHTML = "";
        for (let i = 0; i < completedTasks.length; i++) {
            if (completedTasks[i].priority == completedFilterPriority) {
                document.getElementById("completedTasks").innerHTML += "<li class='list-group-item' id='completedTask" + i + "'>" + completedTasks[i].title + "</li>";
            }
        }
    }
});

// Search Pending Tasks
document.getElementById("searchPendingTasks").addEventListener("submit", function (event) {
    event.preventDefault();
    let pendingSearch = document.getElementById("pendingSearch").value;
    document.getElementById("pendingTasks").innerHTML = "";
    for (let i = 0; i < pendingTasks.length; i++) {
        if (pendingTasks[i].title.toLowerCase().includes(pendingSearch)) {
            document.getElementById("pendingTasks").innerHTML += "<li class='list-group-item' id='pendingTask" + i + "'><div class='row justify-content-center'><div class='col-10'>" + pendingTasks[i].title + "</div><div class='col-2'><button class='btn btn-primary justify-content-end' type='submit' onclick='completeTask(" + i + ")'><i class='fa-solid fa-circle-check'></i></button></div></div></li>";
        }
    }
});

// Search Completed Tasks
document.getElementById("searchCompletedTasks").addEventListener("submit", function (event) {
    event.preventDefault();
    let completedSearch = document.getElementById("completedSearch").value;
    document.getElementById("completedTasks").innerHTML = "";
    for (let i = 0; i < completedTasks.length; i++) {
        if (completedTasks[i].title.toLowerCase().includes(completedSearch)) {
            document.getElementById("completedTasks").innerHTML += "<li class='list-group-item' id='completedTask" + i + "'>" + completedTasks[i].title + "</li>";
        }
    }
});

function searchArray(arr, title) {
    for (let i = 0; i < arr.length; i++) {
        if (arr[i].title == title) {
            return true
        }
    }
    return false;
}