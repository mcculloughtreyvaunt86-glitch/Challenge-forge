import { initializeApp }
from "https://www.gstatic.com/firebasejs/12.5.0/firebase-app.js";

import {
    getFirestore,
    collection,
    getDocs
}
from "https://www.gstatic.com/firebasejs/12.5.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyC-8Zy6G6GhyoRrHByJ7HIUcJ35H9Ur-ZY",
  authDomain: "challenge-forge-a4eed.firebaseapp.com",
  projectId: "challenge-forge-a4eed",
  storageBucket: "challenge-forge-a4eed.firebasestorage.app",
  messagingSenderId: "127857551351",
  appId: "1:127857551351:web:4e171f47d11e40d82170f2",
  measurementId: "G-T3MY8T8KJW"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const challengeList = document.getElementById("challenge-list");
const emptyMessage = document.getElementById("empty-message");

async function loadChallenges() {

    try {

        const snapshot = await getDocs(
            collection(db, "challenges")
        );

        if (snapshot.empty) {
            return;
        }

        emptyMessage.style.display = "none";

        snapshot.forEach((doc) => {

            const challenge = doc.data();

            challengeList.innerHTML += `
            <a href="challenge.html?id=${doc.id}"
               style="text-decoration:none;color:white;">

                <div class="card">

                    <h3>${challenge.game}</h3>

                    <h4>${challenge.title}</h4>

                    <p>${challenge.description}</p>

                    <br>

                    <p>Difficulty: ${challenge.difficulty}</p>

                    <p>Status: ${challenge.status}</p>

                </div>

            </a>
            `;

        });

    } catch (error) {

        console.error("Error loading challenges:", error);

        challengeList.innerHTML = `
            <div class="card">
                <h3>⚠️ Error Loading Challenges</h3>
                <p>${error.message}</p>
            </div>
        `;
    }

}
