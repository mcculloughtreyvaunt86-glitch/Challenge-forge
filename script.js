fetch("challenges.json")
.then(response => response.json())
.then(challenges => {

  const container = document.getElementById("challenge-list");

  challenges.forEach(challenge => {

    container.innerHTML += `
      <div class="card">
        <h3>${challenge.game}</h3>
        <p>${challenge.title}</p>

        <div class="progress-bar">
          <div class="progress-fill"
               style="width:${challenge.progress}%">
          </div>
        </div>

        <p>${challenge.progress}% Complete</p>
      </div>
    `;
  });

});
