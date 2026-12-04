
document.addEventListener("DOMContentLoaded", () => {
  // ==========================================
  // 1. GENERAL UTILITIES
  // ==========================================

  const $ = id => document.getElementById(id);

  const readStorage = (key, fallback) => {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return value ?? fallback;
    } catch {
      return fallback;
    }
  };

  const writeStorage = (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      alert("Your browser could not save this information. Check your storage settings.");
      return false;
    }
  };

  const escapeHTML = value =>
    String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);

  const localDateValue = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  let tasks = readStorage("ss_tasks", []);
  let notes = readStorage("ss_notes", []);

  if (!Array.isArray(tasks)) tasks = [];
  if (!Array.isArray(notes)) notes = [];

  $("todayDate").textContent = new Date().toLocaleDateString(
    "en-IN",
    { day: "numeric", month: "short", year: "numeric" }
  );

  // ==========================================
  // 2. PAGE NAVIGATION
  // ==========================================

  const pages = document.querySelectorAll(".page");
  const navLinks = document.querySelectorAll(".nav-link");

  function showPage(pageName) {
    const target = $(pageName);
    if (!target) return;

    pages.forEach(page => page.classList.remove("active"));
    target.classList.add("active");

    navLinks.forEach(link => {
      link.classList.toggle("active", link.dataset.page === pageName);
    });

    const activeLink = document.querySelector(
      `.nav-link[data-page="${pageName}"]`
    );

    $("currentPage").textContent =
      activeLink?.querySelector("span")?.textContent || "Workspace";

    $("sidebar").classList.remove("open");

    window.scrollTo({ top: 0, behavior: "smooth" });
    updateDashboard();
  }

  navLinks.forEach(link => {
    link.addEventListener("click", () => showPage(link.dataset.page));
  });

  document.querySelectorAll("[data-go]").forEach(button => {
    button.addEventListener("click", () => showPage(button.dataset.go));
  });

  $("menuToggle").addEventListener("click", () => {
    $("sidebar").classList.toggle("open");
  });

  // ==========================================
  // 3. DASHBOARD
  // ==========================================

  function updateDashboard() {
    const completed = tasks.filter(task => task.done).length;

    $("taskStat").textContent = tasks.length;
    $("completedStat").textContent = completed;
    $("noteStat").textContent = notes.length;
    $("cardStat").textContent = flashcards.length;

    const dashboardTasks = $("dashboardTasks");
    const pending = tasks.filter(task => !task.done).slice(0, 4);

    if (pending.length === 0) {
      dashboardTasks.innerHTML =
        '<p class="empty-state">No pending tasks. Great work!</p>';
      return;
    }

    dashboardTasks.innerHTML = pending.map(task => `
      <div class="task-item">
        <div class="task-info">
          <strong>${escapeHTML(task.title)}</strong>
          <small>${escapeHTML(task.subject)} · ${escapeHTML(task.date || "No deadline")}</small>
        </div>
      </div>
    `).join("");
  }

  // ==========================================
  // 4. RESEARCH LAB
  // ==========================================

  $("saveResearch").addEventListener("click", () => {
    const topic = $("researchTopic").value.trim();
    const content = $("researchNotes").value.trim();

    if (!topic || !content) {
      alert("Please enter both a topic and your research findings.");
      return;
    }

    const note = {
      id: Date.now(),
      topic,
      content,
      date: new Date().toLocaleDateString("en-IN")
    };

    notes.unshift(note);

    if (!writeStorage("ss_notes", notes)) {
      notes.shift();
      return;
    }

    $("researchTopic").value = "";
    $("researchNotes").value = "";

    renderNotes();
    updateDashboard();

    alert("Your research notes have been saved!");
  });

  $("clearResearch").addEventListener("click", () => {
    $("researchTopic").value = "";
    $("researchNotes").value = "";
  });

  function renderNotes() {
    const container = $("savedNotes");

    if (notes.length === 0) {
      container.innerHTML =
        '<p class="empty-state">Your saved notes will appear here.</p>';
      return;
    }

    container.innerHTML = notes.map(note => `
      <article class="note-card">
        <button class="delete-note"
          data-delete-note="${Number(note.id)}"
          aria-label="Delete note">✕</button>
        <h3>${escapeHTML(note.topic)}</h3>
        <p>${escapeHTML(note.content)}</p>
        <small>Saved on ${escapeHTML(note.date)}</small>
      </article>
    `).join("");
  }

  $("savedNotes").addEventListener("click", event => {
    const button = event.target.closest("[data-delete-note]");
    if (!button) return;

    const id = Number(button.dataset.deleteNote);
    const previousNotes = notes;

    notes = notes.filter(note => Number(note.id) !== id);

    if (!writeStorage("ss_notes", notes)) {
      notes = previousNotes;
      return;
    }

    renderNotes();
    updateDashboard();
  });

  // ==========================================
  // 5. AI TUTOR DEMONSTRATION
  // ==========================================

  const tutorKnowledge = [
    {
      keywords: ["artificial intelligence", "what is ai", "define ai"],
      answer: "Artificial Intelligence (AI) is a branch of computer science that focuses on building systems capable of performing tasks that typically require human intelligence. Examples include understanding language, recognizing images and making predictions. Think of AI as teaching computers to solve problems using data and algorithms. 💡"
    },
    {
      keywords: ["python loop", "python loops", "loops"],
      answer: "A loop in Python allows us to repeat a block of code multiple times. Two common types are: <b>1. For loop:</b> Used to iterate over a sequence. <b>2. While loop:</b> Repeats while a condition is true. Example: <code>for i in range(5): print(i)</code> prints numbers from 0 to 4."
    },
    {
      keywords: ["machine learning", "what is ml"],
      answer: "Machine Learning is a subset of AI in which computers learn patterns from data and use them to make predictions or decisions. For example, an email spam filter learns from examples of spam and legitimate emails. Three common learning types are supervised, unsupervised and reinforcement learning."
    },
    {
      keywords: ["html"],
      answer: "HTML stands for HyperText Markup Language. It provides the structure of a webpage using elements such as headings, paragraphs, images and links. CSS handles styling, while JavaScript adds interactivity."
    },
    {
      keywords: ["css"],
      answer: "CSS stands for Cascading Style Sheets. It controls how HTML elements look, including colors, fonts, spacing, positioning and responsive layouts."
    },
    {
      keywords: ["javascript"],
      answer: "JavaScript is a programming language that makes websites interactive. It can respond to button clicks, validate forms, update page content and communicate with APIs."
    },
    {
      keywords: ["python"],
      answer: "Python is a high-level, general-purpose programming language known for readable syntax. It is widely used in automation, web development, data science, AI and machine learning."
    },
    {
      keywords: ["study", "revision", "exam"],
      answer: "Try dividing your revision into focused sessions. First understand the concept, then create short notes, practise questions and use active recall. Take short breaks between sessions. Consistent revision is more effective than relying only on last-minute studying. 📚"
    },
    {
      keywords: ["prompt engineering"],
      answer: "Prompt engineering is the practice of designing and refining instructions given to AI systems to obtain more useful and relevant outputs. A good prompt usually includes a clear task, context, constraints and the desired output format."
    }
  ];

  function getTutorAnswer(question) {
    const normalized = question.toLowerCase();

    const match = tutorKnowledge.find(item =>
      item.keywords.some(keyword => normalized.includes(keyword))
    );

    if (match) return match.answer;

    return "That's an interesting question! Try breaking the topic into smaller concepts, identifying what you already understand and exploring the unfamiliar parts. This prototype currently supports a limited set of predefined educational topics. For a complete answer, consult your learning materials or a connected AI tutor.";
  }

  function addChatMessage(message, sender) {
    const chat = $("chatWindow");

    const element = document.createElement("div");
    element.className =
      `chat-message ${sender === "user" ? "user-message" : "bot-message"}`;

    const avatar = document.createElement("div");
    avatar.className = "message-avatar";
    avatar.textContent = sender === "user" ? "S" : "✧";

    const bubble = document.createElement("div");
    bubble.className = "message-bubble";

    if (sender === "user") {
      bubble.textContent = message;
    } else {
      // Bot messages contain only predefined, developer-authored HTML.
      bubble.innerHTML = message;
    }

    element.append(avatar, bubble);
    chat.appendChild(element);
    chat.scrollTop = chat.scrollHeight;
  }

  function sendTutorQuestion() {
    const question = $("tutorInput").value.trim();
    if (!question) return;

    addChatMessage(question, "user");
    $("tutorInput").value = "";

    const answer = getTutorAnswer(question);

    window.setTimeout(() => {
      addChatMessage(answer, "bot");
    }, 350);
  }

  $("sendQuestion").addEventListener("click", sendTutorQuestion);

  $("tutorInput").addEventListener("keydown", event => {
    if (event.key === "Enter") sendTutorQuestion();
  });

  document.querySelectorAll("[data-question]").forEach(button => {
    button.addEventListener("click", () => {
      $("tutorInput").value = button.dataset.question;
      sendTutorQuestion();
    });
  });

  // ==========================================
  // 6. FLASHCARDS
  // ==========================================

  const flashcards = [
    {
      question: "What does HTML stand for?",
      answer: "HyperText Markup Language"
    },
    {
      question: "What is the primary purpose of CSS?",
      answer: "To style and design the appearance of webpages."
    },
    {
      question: "What is an algorithm?",
      answer: "A finite sequence of well-defined steps used to solve a problem."
    },
    {
      question: "What does AI stand for?",
      answer: "Artificial Intelligence"
    },
    {
      question: "What is a variable in programming?",
      answer: "A named storage location used to hold a value."
    }
  ];

  let currentCard = 0;
  let answerVisible = false;

  function renderFlashcard() {
    const card = flashcards[currentCard];

    $("cardQuestion").textContent = card.question;
    $("cardAnswer").textContent = card.answer;
    $("cardCounter").textContent =
      `Card ${currentCard + 1} of ${flashcards.length}`;

    $("cardLabel").textContent =
      answerVisible ? "ANSWER" : "QUESTION";

    $("cardQuestion").classList.toggle("hidden", answerVisible);
    $("cardAnswer").classList.toggle("hidden", !answerVisible);

    $("cardHint").textContent =
      answerVisible
        ? "Click to see question ↗"
        : "Click to reveal answer ↗";
  }

  $("flashcard").addEventListener("click", () => {
    answerVisible = !answerVisible;
    renderFlashcard();
  });

  $("nextCard").addEventListener("click", () => {
    currentCard = (currentCard + 1) % flashcards.length;
    answerVisible = false;
    renderFlashcard();
  });

  $("prevCard").addEventListener("click", () => {
    currentCard = (currentCard - 1 + flashcards.length) % flashcards.length;
    answerVisible = false;
    renderFlashcard();
  });

  // ==========================================
  // 7. QUIZ
  // ==========================================

  const quizQuestions = [
    {
      question: "Which language is used to structure webpages?",
      options: ["Python", "HTML", "Java", "SQL"],
      answer: 1
    },
    {
      question: "Which technology is responsible for webpage styling?",
      options: ["CSS", "HTML", "Python", "C"],
      answer: 0
    },
    {
      question: "What does AI stand for?",
      options: [
        "Automated Internet",
        "Artificial Intelligence",
        "Advanced Interface",
        "Applied Information"
      ],
      answer: 1
    },
    {
      question: "Which Python keyword is used to define a function?",
      options: ["function", "define", "def", "fun"],
      answer: 2
    },
    {
      question: "Which of these is a type of machine learning?",
      options: [
        "Supervised learning",
        "Markup learning",
        "Browser learning",
        "Visual styling"
      ],
      answer: 0
    }
  ];

  let quizIndex = 0;
  let quizAnswered = false;
  let quizScore = 0;

  function renderQuiz() {
    const question = quizQuestions[quizIndex];
    quizAnswered = false;

    $("quizQuestion").textContent =
      `Q${quizIndex + 1}. ${question.question}`;

    $("quizFeedback").textContent = "";
    $("quizFeedback").style.color = "";

    $("nextQuiz").textContent =
      quizIndex === quizQuestions.length - 1
        ? "See results →"
        : "Next question →";

    $("quizOptions").innerHTML = question.options.map((option, index) => `
      <button class="quiz-option" data-option="${index}">
        ${escapeHTML(option)}
      </button>
    `).join("");
  }

  function answerQuiz(selected) {
    if (quizAnswered) return;

    quizAnswered = true;

    const correct = quizQuestions[quizIndex].answer;

    if (selected === correct) {
      quizScore++;
      $("quizFeedback").textContent = "✓ Correct! Excellent work.";
      $("quizFeedback").style.color = "#36a66e";
    } else {
      $("quizFeedback").textContent =
        `✗ Not quite. Correct answer: ${quizQuestions[quizIndex].options[correct]}`;
      $("quizFeedback").style.color = "#d46f7b";
    }

    document.querySelectorAll(".quiz-option").forEach(option => {
      option.disabled = true;

      const optionIndex = Number(option.dataset.option);

      if (optionIndex === correct) {
        option.classList.add("correct");
      }

      if (optionIndex === selected && selected !== correct) {
        option.classList.add("wrong");
      }
    });
  }

  function renderQuizResult() {
    const percentage = Math.round(
      quizScore / quizQuestions.length * 100
    );

    $("quizArea").innerHTML = `
      <div class="output-box">
        <h2>Quiz completed! 🎉</h2>
        <p>You scored ${quizScore} out of ${quizQuestions.length}.</p>
        <h2>${percentage}%</h2>
        <button class="primary-btn" id="restartQuiz">Try again</button>
      </div>
    `;
  }

  function restartQuiz() {
    quizIndex = 0;
    quizScore = 0;
    quizAnswered = false;

    $("quizArea").innerHTML = `
      <p id="quizQuestion" class="quiz-question"></p>
      <div id="quizOptions" class="quiz-options"></div>
      <p id="quizFeedback" class="feedback" aria-live="polite"></p>
      <button id="nextQuiz" class="primary-btn">Next question →</button>
    `;

    renderQuiz();
  }

  // One event listener handles quiz answers, navigation and restart.
  // It remains attached even when the quiz content is rebuilt.
  $("quizArea").addEventListener("click", event => {
    const optionButton = event.target.closest("[data-option]");

    if (optionButton) {
      answerQuiz(Number(optionButton.dataset.option));
      return;
    }

    if (event.target.closest("#nextQuiz")) {
      if (!quizAnswered) {
        alert("Please select an answer first!");
        return;
      }

      if (quizIndex === quizQuestions.length - 1) {
        renderQuizResult();
      } else {
        quizIndex++;
        renderQuiz();
      }

      return;
    }

    if (event.target.closest("#restartQuiz")) {
      restartQuiz();
    }
  });

  // ==========================================
  // 8. STUDY PLANNER
  // ==========================================

  $("taskDate").min = localDateValue();

  $("taskForm").addEventListener("submit", event => {
    event.preventDefault();

    const title = $("taskTitle").value.trim();

    if (!title) {
      alert("Please enter a task name.");
      return;
    }

    const task = {
      id: Date.now(),
      title,
      subject: $("taskSubject").value,
      date: $("taskDate").value,
      done: false
    };

    tasks.push(task);

    if (!writeStorage("ss_tasks", tasks)) {
      tasks.pop();
      return;
    }

    $("taskForm").reset();
    $("taskDate").min = localDateValue();

    renderTasks();
    updateDashboard();
  });

  function renderTasks() {
    const container = $("taskList");

    if (tasks.length === 0) {
      container.innerHTML =
        '<p class="empty-state">No tasks added yet.</p>';
    } else {
      container.innerHTML = tasks.map(task => `
        <div class="task-item ${task.done ? "done" : ""}">
          <input
            class="task-check"
            type="checkbox"
            data-task-check="${Number(task.id)}"
            ${task.done ? "checked" : ""}
            aria-label="Mark task complete">

          <div class="task-info">
            <strong>${escapeHTML(task.title)}</strong>
            <small>${escapeHTML(task.subject)} · ${escapeHTML(task.date || "No deadline")}</small>
          </div>

          <button class="delete-task"
            data-delete-task="${Number(task.id)}"
            aria-label="Delete task">✕</button>
        </div>
      `).join("");
    }

    const completed = tasks.filter(task => task.done).length;
    const percentage = tasks.length
      ? Math.round(completed / tasks.length * 100)
      : 0;

    $("progressBar").style.width = percentage + "%";
    $("progressText").textContent =
      `${percentage}% completed (${completed}/${tasks.length} tasks)`;
  }

  $("taskList").addEventListener("change", event => {
    const checkbox = event.target.closest("[data-task-check]");
    if (!checkbox) return;

    const id = Number(checkbox.dataset.taskCheck);
    const previousTasks = tasks;

    tasks = tasks.map(task =>
      Number(task.id) === id
        ? { ...task, done: checkbox.checked }
        : task
    );

    if (!writeStorage("ss_tasks", tasks)) {
      tasks = previousTasks;
      renderTasks();
      return;
    }

    renderTasks();
    updateDashboard();
  });

  $("taskList").addEventListener("click", event => {
    const button = event.target.closest("[data-delete-task]");
    if (!button) return;

    const id = Number(button.dataset.deleteTask);
    const previousTasks = tasks;

    tasks = tasks.filter(task => Number(task.id) !== id);

    if (!writeStorage("ss_tasks", tasks)) {
      tasks = previousTasks;
      return;
    }

    renderTasks();
    updateDashboard();
  });

  // ==========================================
  // 9. WRITING STUDIO
  // ==========================================

  $("writingInput").addEventListener("input", () => {
    const text = $("writingInput").value.trim();

    const words = text
      ? text.split(/\s+/).filter(Boolean).length
      : 0;

    $("wordCount").textContent = `${words} words`;
    $("charCount").textContent =
      `${$("writingInput").value.length} characters`;
  });

  $("reviewWriting").addEventListener("click", () => {
    const text = $("writingInput").value.trim();

    if (!text) {
      alert("Please enter some writing first.");
      return;
    }

    const words = text.split(/\s+/).filter(Boolean).length;
    const sentences = text.split(/[.!?]+/).filter(s => s.trim()).length;

    const longWords = text.split(/\s+/).filter(word =>
      word.replace(/[^a-zA-Z]/g, "").length > 12
    ).length;

    const feedback = [];

    feedback.push(
      `Your paragraph contains ${words} words and approximately ${sentences} sentences.`
    );

    feedback.push(
      words < 30
        ? "Consider adding more explanation and supporting details."
        : "You have provided a reasonable amount of content."
    );

    feedback.push(
      longWords > 3
        ? "Review lengthy words to ensure your writing remains easy to understand."
        : "Your word choices appear relatively concise."
    );

    const hasLongSentence = text
      .split(/[.!?]+/)
      .filter(sentence => sentence.trim())
      .some(sentence => sentence.trim().split(/\s+/).length > 30);

    if (hasLongSentence) {
      feedback.push("Some sentences may be lengthy. Consider splitting them into shorter sentences.");
    }

    feedback.push(
      "Remember to verify grammar, spelling, facts and citations before submission."
    );

    $("writingResult").textContent = feedback.join("\n\n");
    $("writingOutput").classList.remove("hidden");
  });

  // ==========================================
  // 10. PRESENTATION STUDIO
  // ==========================================

  $("generatePresentation").addEventListener("click", () => {
    const topic = $("presentationTopic").value.trim();
    const audience = $("presentationAudience").value;

    if (!topic) {
      alert("Please enter a presentation topic.");
      return;
    }

    const slides = [
      {
        title: "Introduction",
        detail: `Introduce ${topic} and explain why it matters.`
      },
      {
        title: "Background & Context",
        detail: "Present the background, important definitions and context."
      },
      {
        title: "Key Concepts",
        detail: "Explain the main concepts, principles and supporting information."
      },
      {
        title: "Applications & Examples",
        detail: "Include practical examples, case studies and real-world applications."
      },
      {
        title: "Challenges & Opportunities",
        detail: "Discuss limitations, challenges and potential improvements."
      },
      {
        title: "Conclusion",
        detail: "Summarize the main points and present your final takeaway."
      },
      {
        title: "References",
        detail: "List the reliable sources and research materials used."
      }
    ];

    $("slideList").innerHTML = `
      <p class="slide-audience">
        Topic: ${escapeHTML(topic)} · Audience: ${escapeHTML(audience)}
      </p>
      ${slides.map((slide, index) => `
        <div class="slide-item">
          <strong>SLIDE ${index + 1} — ${escapeHTML(slide.title)}</strong>
          <p>${escapeHTML(slide.detail)}</p>
        </div>
      `).join("")}
    `;

    $("presentationOutput").classList.remove("hidden");
  });

  // ==========================================
  // 11. INITIALIZE WEBSITE
  // ==========================================

  renderNotes();
  renderFlashcard();
  renderQuiz();
  renderTasks();
  updateDashboard();
});