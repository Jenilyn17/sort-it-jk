(() => {
  const challenges = window.BIBLE_CHALLENGES || [];
  const home = document.getElementById("home-screen");
  const game = document.getElementById("game-screen");
  const result = document.getElementById("result-screen");
  const grid = document.getElementById("challenge-grid");
  const answerList = document.getElementById("answer-list");
  const submitButton = document.getElementById("submit-button");
  const feedback = document.getElementById("feedback");
  const attemptsEl = document.getElementById("attempt-dots");
  const progressLine = document.getElementById("progress-line");

  let current = null;
  let order = [];
  let locked = [];
  let submissions = 0;
  let dragIndex = null;

  const shuffle = (array) => {
    const copy = [...array];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  function makeStartingOrder(items) {
    let mixed = shuffle(items.map((text, index) => ({ text, answerIndex: index })));
    if (mixed.every((item, index) => item.answerIndex === index)) {
      [mixed[0], mixed[1]] = [mixed[1], mixed[0]];
    }
    return mixed;
  }

  function showScreen(which) {
    home.classList.toggle("hidden", which !== "home");
    game.classList.toggle("hidden", which !== "game");
    result.classList.toggle("hidden", which !== "result");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderChallenges() {
    document.getElementById("challenge-count").textContent = `${challenges.length} CHALLENGES`;
    grid.innerHTML = "";
    challenges.forEach((challenge) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "challenge-card";
      button.innerHTML = `
        <div class="card-top"><span class="card-icon" aria-hidden="true">${challenge.icon || "✦"}</span>
        <span class="card-size">${challenge.items.length} ITEMS</span></div>
        <div><strong>${escapeHtml(challenge.title)}</strong><div class="card-category">${escapeHtml(challenge.category)}</div></div>`;
      button.addEventListener("click", () => startChallenge(challenge.id));
      grid.appendChild(button);
    });
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (ch) => ({
      "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
    })[ch]);
  }

  function startChallenge(id) {
    current = challenges.find((challenge) => challenge.id === id);
    if (!current) return;
    order = makeStartingOrder(current.items);
    locked = current.items.map(() => false);
    submissions = 0;
    document.getElementById("game-category").textContent = current.category.toUpperCase();
    document.getElementById("game-title").textContent = current.title;
    document.getElementById("game-reference").textContent = current.reference || "";
    feedback.textContent = current.note || "Arrange the answers, then submit your order.";
    feedback.className = "feedback";
    submitButton.disabled = false;
    updateAttempts();
    renderRows();
    showScreen("game");
  }

  function updateAttempts() {
    attemptsEl.innerHTML = "";
    for (let i = 0; i < 3; i++) {
      const dot = document.createElement("span");
      dot.className = `attempt-dot ${i >= submissions ? "active" : ""}`;
      dot.setAttribute("aria-label", i >= submissions ? "Submission available" : "Submission used");
      attemptsEl.appendChild(dot);
    }
    const correct = locked.filter(Boolean).length;
    progressLine.innerHTML = `<span>${correct} of ${current.items.length} locked in</span><span>${Math.round(correct / current.items.length * 100)}% complete</span>`;
  }

  function renderRows() {
    answerList.innerHTML = "";
    order.forEach((item, index) => {
      const row = document.createElement("div");
      row.className = "answer-row";
      row.dataset.index = index;

      const number = document.createElement("div");
      number.className = "slot-number";
      number.textContent = index + 1;
      number.setAttribute("aria-label", `Position ${index + 1}`);

      const card = document.createElement("div");
      card.className = `answer-card ${locked[index] ? "correct locked" : ""}`;
      card.dataset.index = index;

      const handle = document.createElement("button");
      handle.type = "button";
      handle.className = "drag-handle";
      handle.textContent = "⠿";
      handle.title = locked[index] ? "Correct answer locked" : "Drag to another position";
      handle.setAttribute("aria-label", `Drag ${item.text}`);
      handle.disabled = locked[index];
      handle.addEventListener("pointerdown", (event) => beginDrag(event, index, card));

      const text = document.createElement("span");
      text.className = "answer-text";
      text.textContent = item.text;

      const check = document.createElement("span");
      check.className = "lock-check";
      check.textContent = "✓";
      check.setAttribute("aria-label", "Correct");

      const controls = document.createElement("div");
      controls.className = "move-controls";
      const up = document.createElement("button");
      up.type = "button"; up.className = "move-button"; up.textContent = "↑";
      up.title = "Move up"; up.setAttribute("aria-label", `Move ${item.text} up`);
      up.disabled = locked[index] || !canSwap(index, index - 1);
      up.addEventListener("click", () => moveItem(index, index - 1));
      const down = document.createElement("button");
      down.type = "button"; down.className = "move-button"; down.textContent = "↓";
      down.title = "Move down"; down.setAttribute("aria-label", `Move ${item.text} down`);
      down.disabled = locked[index] || !canSwap(index, index + 1);
      down.addEventListener("click", () => moveItem(index, index + 1));
      controls.append(up, down);

      card.append(handle, text, check, controls);
      row.append(number, card);
      answerList.appendChild(row);
    });
  }

  function canSwap(from, to) {
    return to >= 0 && to < order.length && !locked[from] && !locked[to];
  }

  function moveItem(from, to) {
    if (!canSwap(from, to)) return;
    [order[from], order[to]] = [order[to], order[from]];
    renderRows();
  }

  function beginDrag(event, index, card) {
    if (locked[index] || event.button !== 0) return;
    event.preventDefault();
    dragIndex = index;
    card.classList.add("dragging");
    const onUp = (upEvent) => {
      if (dragIndex === null) return;
      const target = document.elementFromPoint(upEvent.clientX, upEvent.clientY);
      const targetRow = target && target.closest(".answer-row");
      if (targetRow) {
        const targetIndex = Number(targetRow.dataset.index);
        if (targetIndex !== dragIndex && canSwap(dragIndex, targetIndex)) {
          [order[dragIndex], order[targetIndex]] = [order[targetIndex], order[dragIndex]];
        }
      }
      dragIndex = null;
      document.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointercancel", onCancel);
      renderRows();
    };
    const onCancel = () => {
      dragIndex = null;
      document.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointercancel", onCancel);
      renderRows();
    };
    document.addEventListener("pointerup", onUp, { once: true });
    document.addEventListener("pointercancel", onCancel, { once: true });
  }

  function submitOrder() {
    if (!current || submitButton.disabled) return;
    submissions++;
    let newlyLocked = 0;
    order.forEach((item, index) => {
      if (!locked[index] && item.answerIndex === index) {
        locked[index] = true;
        newlyLocked++;
      }
    });
    const totalLocked = locked.filter(Boolean).length;
    updateAttempts();
    renderRows();

    if (totalLocked === current.items.length) {
      showResult(true);
      return;
    }
    if (submissions >= 3) {
      showResult(false);
      return;
    }

    const remaining = current.items.length - totalLocked;
    feedback.className = newlyLocked ? "feedback good" : "feedback bad";
    if (newlyLocked > 0) {
      feedback.textContent = `${newlyLocked} ${newlyLocked === 1 ? "answer is" : "answers are"} correct and locked! ${remaining} left to solve.`;
    } else {
      feedback.textContent = `No new answers locked this time. ${remaining} ${remaining === 1 ? "answer" : "answers"} still to solve.`;
    }
  }

  function showResult(won) {
    showScreen("result");
    document.getElementById("result-symbol").textContent = won ? "✓" : "✦";
    document.getElementById("result-eyebrow").textContent = won ? "CHALLENGE COMPLETE" : "KEEP LEARNING";
    document.getElementById("result-title").textContent = won ? "Well done!" : "That's three submissions.";
    const lockedCount = locked.filter(Boolean).length;
    document.getElementById("result-message").textContent = won
      ? `You put all ${current.items.length} answers in the right order in ${submissions} ${submissions === 1 ? "submission" : "submissions"}. Great work!`
      : `You locked in ${lockedCount} of ${current.items.length} answers. Review the correct order below, then give it another try.`;
    document.getElementById("reveal-title").textContent = current.title;
    document.getElementById("reveal-reference").textContent = current.reference || "";
    const reveal = document.getElementById("reveal-list");
    reveal.innerHTML = "";
    current.items.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      reveal.appendChild(li);
    });
  }

  document.getElementById("back-button").addEventListener("click", () => showScreen("home"));
  document.getElementById("choose-another-button").addEventListener("click", () => showScreen("home"));
  document.getElementById("play-again-button").addEventListener("click", () => startChallenge(current.id));
  submitButton.addEventListener("click", submitOrder);

  renderChallenges();
  showScreen("home");
})();