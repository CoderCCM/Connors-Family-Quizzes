var quizzes = {};
var bcImage, bcColor;

blah();

async function blah() {
  var response = await fetch("/requestQuizList", {
    method: "POST",
    body: JSON.stringify({ a: "A" }),
    headers: { "Content-Type": "application/json" },
  });
  var data = await response.json();
  var quizList = data.quizList;
  quizList.reverse();
  quizList.forEach(function (item) {
    var button = document.createElement("button");
    button.innerHTML = item;
    button.onclick = function () {
      navigate(quizHash(item));
    };
    document.body.append(
      button,
      document.createElement("BR"),
      document.createElement("BR"),
      document.createElement("BR")
    );
  });
  route();
}

async function openQuizOverview(quizName) {
  var response = await fetch("/requestQuestions", {
    method: "POST",
    body: JSON.stringify({ quizName: quizName }),
    headers: { "Content-Type": "application/json" },
  });
  console.log(response);
  var data = await response.json();
  bcImage = data.backgroundImage;
  bcColor = data.backgroundColor;

  var objToInsert = { questions: [] };
  data.questions.forEach(function (item, index) {
    var questionObject = {};
    var partsOfQuestion = [];
    partsOfQuestion = item.split("!@#$%^&*()");
    var actualChoices = [];
    actualChoices = partsOfQuestion[1].split("{}|");

    questionObject["question"] = partsOfQuestion[0];
    questionObject["choices"] = [];
    questionObject["correctAnswer"] = partsOfQuestion[2];

    actualChoices.forEach(function (choice) {
      questionObject["choices"].push(choice);
    });

    objToInsert.questions.push(questionObject);
  });
  quizzes[quizName] = objToInsert;
  console.log(quizzes);

  paintColumnOne(quizName);
  if (parseRoute().quiz === quizName) {
    document.getElementById("quizOverviewOverlay").style.display = "block";
  }
}
var quizNameGlobal, quizDateGlobal;
async function paintColumnOne(quizName) {
  quizNameGlobal = quizName;
  document.getElementById("participants").innerHTML = "";
  document.getElementById("column1").style.backgroundColor = bcColor;
  document.getElementById("questionsDiv").style.backgroundColor = bcColor;
  var detailPane = document.getElementById("column2");
  detailPane.innerHTML = "";
  detailPane.style.backgroundImage = "";
  var scoreArray = [];
  document.getElementById("quizName").innerHTML = quizName;
  document.getElementById("quizDate").innerHTML = ""; //quizzes[quizName].date;
  quizDateGlobal = ""; //quizzes[quizName].date;

  var response = await fetch("/requestParticipantListByQuizName", {
    method: "POST",
    body: JSON.stringify({ quizName: quizName }),
    headers: { "Content-Type": "application/json" },
  });
  console.log(response);
  var data = await response.json();

  var a = data.participants;
  document.getElementById("participantCount").innerHTML =
    "Participants: " + String(Number(a.length));
  var highestscore = 0,
    highestIndex = [];
  a.forEach(async function (item, indexier) {
    var score;
    var numRight = 0;
    var p = document.createElement("p");

    var response = await fetch("/requestChoicesByName", {
      method: "POST",
      body: JSON.stringify({ quizName: quizName, participantName: item }),
      headers: { "Content-Type": "application/json" },
    }).then(async (response) => {
      var data = await response.json().then(async (data) => {
        var b = data.choices;
        console.log(b);
        b.forEach(function (selection, index) {
          if (selection == quizzes[quizName].questions[index].correctAnswer) {
            numRight++;
          }
        });
        if (numRight > highestscore) {
          highestscore = numRight;
          highestIndex = [];
          highestIndex.push(indexier);
        } else if (numRight == highestscore) {
          highestIndex.push(indexier);
        }
        var score = Math.floor(
          Number(numRight / quizzes[quizName].questions.length) * 100
        );
        scoreArray.push(
          Math.floor(
            Number(numRight / quizzes[quizName].questions.length) * 100
          )
        );
        console.log(scoreArray);
        p.innerHTML = item + " \u2014 " + score + "%";
        p.id = indexier;
        p.onclick = function () {
          var c = document.getElementById("column2");
          c.innerHTML = "";
          c.style.backgroundImage = "url(" + bcImage + ")";
          c.scrollIntoView({ behavior: "smooth", block: "start" });
          var h1 = document.createElement("h1");
          h1.innerHTML = item + "'s Quiz:";
          h1.style.backgroundColor = bcColor;
          h1.style.width = "content";
          c.append(h1);
          quizzes[quizName].questions.forEach(function (question, indexer) {
            var h2 = document.createElement("h2");
            h2.innerHTML = Number(indexer + 1) + ". " + question.question;
            h2.style.backgroundColor = bcColor;
            h2.style.width = "content";
            c.append(h2);
            question.choices.forEach(function (choice, index) {
              console.log(choice);
              var h3 = document.createElement("h3");
              if (index == question.correctAnswer) {
                h3.style.backgroundColor = "lightgreen";
              }
              if (b[indexer] == index) {
                if (index == question.correctAnswer) {
                  h3.style.backgroundColor = "lightgreen";
                } else {
                  h3.style.backgroundColor = "red";
                }
              }
              if (!h3.style.backgroundColor) {
                h3.style.backgroundColor = bcColor;
              }
              h3.style.width = "content";
              h3.innerHTML = choice;
              h3.className = "optionH3";
              c.append(h3);
            });
          });
        };
        document.getElementById("participants").append(p);
        console.log(p);
        if (indexier == a.length - 1) {
          await new Promise((r) => setTimeout(r, 1000));

          console.log(indexier);
          console.log("a");
          //totalPointsPossible=Number(quizzes[quizName].questions.length)*a.length;
          var sum = 0;
          console.log("a");
          console.log(scoreArray);
          scoreArray.forEach(function (score) {
            console.log(score);
            sum = sum + Number(score);
          });

          console.log("a");
          console.log("SUM ", sum);
          var average = Math.floor(sum / scoreArray.length);
          document.getElementById("participantCount").innerHTML =
            "Participants: " +
            Number(a.length) +
            ", avg. score: " +
            average +
            "%";
          highestIndex.forEach(function (item) {
            document.getElementById(item).style.backgroundColor = "gold";
          });
        }
      });
    });
  });
}
var selections = [];
var selectionNames = []; // same order as selections: who made each set of choices
async function openQuestionOverview() {
  document.getElementById("questionOverviewOpener").style.display = "none";
  document.getElementById("questionOverviewOverlay").style.backgroundImage =
    "url(" + bcImage + ")";
  selections = [];
  selectionNames = [];

  var response = await fetch("/requestParticipantListByQuizName", {
    method: "POST",
    body: JSON.stringify({ quizName: quizNameGlobal }),
    headers: { "Content-Type": "application/json" },
  });
  console.log(response);
  var data = await response.json();
  var f = data.participants;
  f.forEach(async function (quizTaker, index) {
    console.log("QT: " + quizTaker);
    if (quizTaker !== "QWERTYUIOP") {
      var response = await fetch("/requestChoicesByName", {
        method: "POST",
        body: JSON.stringify({
          quizName: quizNameGlobal,
          participantName: quizTaker,
        }),
        headers: { "Content-Type": "application/json" },
      }).then(async (responsee) => {
        var data = await responsee.json().then(async (datae) => {
          console.log("QTC: ", datae);
          var g = datae.choices;
          selections.push(g);
          selectionNames.push(quizTaker);

          if (index == f.length - 1) {
            await new Promise((r) => setTimeout(r, 1000));
            console.log("QTC EOL" + f.length);
            console.log(selections);
            renderQuestionOverview();
            if (parseRoute().view === "questions") {
              document.getElementById("questionOverviewOverlay").style.display =
                "block";
            }

            document.getElementById("questionOverviewOpener").style.display =
              "inline-block";
          }
        });
      });
    }
  });
}
function makeEl(tag, className) {
  var node = document.createElement(tag);
  if (className) node.className = className;
  return node;
}

// One card per question; one row per option with a count badge, the option
// text, a bar showing the share of people, and (optionally) who picked it.
function renderQuestionOverview() {
  var total = selections.length;
  document.getElementById("quizName2").innerHTML = quizNameGlobal;
  document.getElementById("quizDate2").innerHTML = quizDateGlobal;
  document.getElementById("quizMeta").textContent =
    total + (total === 1 ? " participant" : " participants");

  var e = document.getElementById("questionsDiv");
  e.innerHTML = "";
  applyNamesToggle();

  quizzes[quizNameGlobal].questions.forEach(function (question, qIndex) {
    var card = makeEl("div", "qCard");

    var title = makeEl("h2", "qTitle");
    var num = makeEl("span", "qNum");
    num.textContent = qIndex + 1;
    var text = makeEl("span", "qText");
    text.innerHTML = question.question;
    title.append(num, text);

    var list = makeEl("ul", "opts");
    question.choices.forEach(function (choice, optIndex) {
      var names = namesWhoChose(qIndex, optIndex);
      var pct = total ? Math.round((names.length / total) * 1000) / 10 : 0;
      var isCorrect = optIndex == question.correctAnswer;

      var li = makeEl("li", "opt" + (isCorrect ? " correct" : ""));
      var main = makeEl("div", "optMain");

      var count = makeEl("div", "optCount");
      var big = makeEl("strong");
      big.textContent = names.length;
      var small = makeEl("small");
      small.textContent = pct + "%";
      count.append(big, small);

      var label = makeEl("div", "optText");
      label.innerHTML = choice;
      main.append(count, label);

      if (isCorrect) {
        var tag = makeEl("span", "optTag");
        tag.textContent = "\u2713 Correct";
        main.append(tag);
      }

      var bar = makeEl("div", "bar");
      var fill = makeEl("span");
      fill.style.width = pct + "%";
      bar.append(fill);

      var who = makeEl("div", "pickers");
      who.textContent = "Picked by: " + (names.join(", ") || "no one");

      li.append(main, bar, who);
      list.append(li);
    });

    card.append(title, list);
    e.append(card);
  });
}

function namesWhoChose(questionIndex, optionIndex) {
  var names = [];
  selections.forEach(function (picks, i) {
    if (picks[questionIndex] == optionIndex) {
      names.push(selectionNames[i]);
    }
  });
  return names.sort();
}

function applyNamesToggle() {
  document
    .getElementById("questionsDiv")
    .classList.toggle(
      "showNames",
      document.getElementById("showNamesToggle").checked
    );
}

function openLiveScoreboard() {
  location.assign("/scoreboard?qName=" + encodeURIComponent(quizNameGlobal));
}


// ---------- Browser history / back button ----------
// The URL hash tells us which screen we're on:
//   (none)                        quiz list
//   #quiz=NAME                    that quiz's overview
//   #quiz=NAME&view=questions     that quiz's question overview
// Moving between screens pushes a history entry, so the browser's back
// button (or a phone's back swipe) steps back one screen, and refreshing
// the page keeps you where you were.
var shownQuiz = null; // quiz whose overview is currently loaded

function quizHash(name, view) {
  return "#quiz=" + encodeURIComponent(name) + (view ? "&view=" + view : "");
}

function parseRoute() {
  var params = new URLSearchParams(location.hash.replace(/^#/, ""));
  return { quiz: params.get("quiz"), view: params.get("view") };
}

function navigate(hash) {
  history.pushState({ app: true }, "", hash || location.pathname + location.search);
  route();
}

function showQuestionOverview() {
  navigate(quizHash(quizNameGlobal, "questions"));
}

// target: "list" or "overview" - where to land if there is no in-app
// history to step back through (e.g. the page was opened from a link)
function goBack(target) {
  if (history.state && history.state.app) {
    history.back();
    return;
  }
  var hash = target === "overview" ? quizHash(quizNameGlobal) : "";
  history.replaceState({}, "", hash || location.pathname + location.search);
  route();
}

async function route() {
  var r = parseRoute();
  var overview = document.getElementById("quizOverviewOverlay");
  var questionOverlay = document.getElementById("questionOverviewOverlay");
  var opener = document.getElementById("questionOverviewOpener");

  if (!r.quiz) {
    // quiz list; forget the loaded quiz so reopening it fetches fresh data
    shownQuiz = null;
    overview.style.display = "none";
    questionOverlay.style.display = "none";
    return;
  }

  if (shownQuiz !== r.quiz) {
    shownQuiz = r.quiz;
    questionOverlay.style.display = "none";
    await openQuizOverview(r.quiz);
  } else {
    overview.style.display = "block";
  }

  if (r.view === "questions") {
    // a hidden opener button means the question overview is already loading
    if (questionOverlay.style.display !== "block" && opener.style.display !== "none") {
      openQuestionOverview();
    }
  } else {
    questionOverlay.style.display = "none";
  }
}

window.addEventListener("popstate", route);