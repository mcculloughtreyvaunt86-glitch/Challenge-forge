import { initializeApp } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-app.js";

import {
    getFirestore,
    collection,
    query,
    where,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/12.5.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyC-8Zy6G6GhyoRrHByJ7HIUcJ35H9Ur-ZY",
    authDomain: "challenge-forge-a4eed.firebaseapp.com",
    projectId: "challenge-forge-a4eed",
    storageBucket: "challenge-forge-a4eed.firebasestorage.app",
    messagingSenderId: "127857551351",
    appId: "1:127857551351:web:4e171f47d11e40d82170f2"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const activeList = document.getElementById("challenge-list");
const completedList = document.getElementById("completed-list");
const emptyMessage = document.getElementById("empty-message");

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function createChallengeCard(id, challenge) {

    const rawProgress = Number(challenge.progress);

    const progress = Number.isFinite(rawProgress)
        ? Math.max(0, Math.min(100, rawProgress))
        : 0;

    const card = document.createElement("a");

    card.href = `challenge.html?id=${encodeURIComponent(id)}`;
    card.className = "challenge-link";
    card.style.textDecoration = "none";
    card.style.color = "white";

    card.innerHTML = `
        <div class="card">

            <h3>🎮 ${escapeHTML(challenge.game)}</h3>

            <h4>${escapeHTML(challenge.title)}</h4>

            <p>${escapeHTML(challenge.description)}</p>

            <p>⚡ Difficulty: ${escapeHTML(challenge.difficulty)}</p>

            <p>🎯 Status: ${escapeHTML(challenge.status)}</p>

            <div class="progress-bar">
                <div class="progress-fill"
                     style="width:${progress}%">
                </div>
            </div>

            <p>${progress}% COMPLETE</p>

        </div>
    `;

    return card;
}

const approvedChallenges = query(
    collection(db, "challenges"),
    where("published", "==", true)
);

onSnapshot(
    approvedChallenges,

    snapshot => {

        activeList.replaceChildren();
        completedList.replaceChildren();

        let activeCount = 0;
        let completedCount = 0;

        snapshot.forEach(document => {

            const challenge = document.data();
            const status = challenge.status || "Active";

            if (status === "Completed") {

                completedList.appendChild(
                    createChallengeCard(document.id, challenge)
                );

                completedCount++;

            } else if (
                status !== "Rejected" &&
                status !== "Pending"
            ) {

                activeList.appendChild(
                    createChallengeCard(document.id, challenge)
                );

                activeCount++;
            }

        });

        emptyMessage.style.display =
            activeCount === 0 ? "block" : "none";

        if (completedCount === 0) {
            const message = document.createElement("p");
            message.textContent = "No completed quests yet.";
            completedList.appendChild(message);
        }

    },

    error => {

        console.error("Firebase error:", error);

        emptyMessage.style.display = "none";

        activeList.textContent =
            "Unable to load challenges. Please try again.";

    }
);
