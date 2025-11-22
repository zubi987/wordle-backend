document.addEventListener("DOMContentLoaded", function () {

  const backendURL = "http://localhost:4000/solve";

  function updateInputFields() {
    const len = parseInt(document.getElementById("wordLength").value);

    const groups = {
      known: document.getElementById("knownGroup"),
      unknown: document.getElementById("unknownGroup"),
      exclude: document.getElementById("excludeGroup")
    };

    Object.values(groups).forEach(g => g.innerHTML = "");

    for (let i = 0; i < len; i++) {
      groups.known.appendChild(createInput("k" + i));
      groups.unknown.appendChild(createInput("u" + i));
      groups.exclude.appendChild(createInput("e" + i));
    }

    applyAutoTab(groups.known);
    applyAutoTab(groups.unknown);
    applyAutoTab(groups.exclude);
  }

  function createInput(id) {
    const input = document.createElement("input");
    input.type = "text";
    input.maxLength = 1;
    input.id = id;
    input.className = "letter-input";
    return input;
  }

  function applyAutoTab(group) {
    const inputs = Array.from(group.querySelectorAll(".letter-input"));

    inputs.forEach((input, idx) => {

      input.addEventListener("input", () => {
        const v = input.value.toLowerCase();

        input.classList.remove("correct-tile", "misplaced-tile");

        if (group.id === "knownGroup" && v) input.classList.add("correct-tile");
        if (group.id === "unknownGroup" && v) input.classList.add("misplaced-tile");

        if (v && idx < inputs.length - 1) {
          inputs[idx + 1].focus();
        }
      });

      input.addEventListener("keydown", e => {
        if (e.key === "Backspace" && input.value === "") {
          inputs.forEach(x => {
            x.value = "";
            x.classList.remove("correct-tile", "misplaced-tile");
          });
          inputs[0].focus();
          e.preventDefault();
        }
      });

    });
  }

  async function submitForm() {

    const pattern = Array.from(document.querySelectorAll("#knownGroup .letter-input"))
      .map(x => x.value || "_")
      .join("");

    const required = Array.from(document.querySelectorAll("#unknownGroup .letter-input"))
      .map(x => x.value.toLowerCase())
      .join("");

    const excluded = Array.from(document.querySelectorAll("#excludeGroup .letter-input"))
      .map(x => x.value.toLowerCase())
      .join("");

    const response = await fetch(backendURL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        game: "wordle",
        pattern,
        required,
        excluded
      })
    });

    const data = await response.json();
    const list = document.getElementById("resultsList");
    list.innerHTML = "";

    if (data.suggestions?.length) {
      data.suggestions.forEach(w => {
        const li = document.createElement("li");
        li.textContent = w;
        list.appendChild(li);
      });
    } else {
      list.innerHTML = "<li>No suggestions found</li>";
    }

    document.querySelector(".results").style.display = "block";
  }

  document.getElementById("resetBtn").addEventListener("click", () => {
    document.querySelectorAll(".letter-input").forEach(x => {
      x.value = "";
      x.classList.remove("correct-tile", "misplaced-tile");
    });
    document.getElementById("resultsList").innerHTML = "";
    document.querySelector(".results").style.display = "none";
  });

  document.getElementById("findBtn").addEventListener("click", submitForm);

  updateInputFields();
  document.getElementById("wordLength").addEventListener("change", updateInputFields);

});
