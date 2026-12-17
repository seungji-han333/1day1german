// 2. 기준일로부터 며칠이 지났는지 계산하기
    const startDate = new Date(2026, 11, 17); // 2026년 12월 17일 (월은 0부터 세기 때문에 12월 = 11)
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const oneDayMs = 1000 * 60 * 60 * 24; // 하루를 밀리초(ms)로 환산한 값
    const diffDays = Math.round((today - startDate) / oneDayMs);

    // 3. 나머지(%) 계산으로 오늘의 문장 번호 뽑기
    const todayIndex = ((diffDays % sentences.length) + sentences.length) % sentences.length;
    const todaySentence = sentences[todayIndex];

    // 4. 화면에 오늘 날짜와 문장 표시하기
    document.getElementById("date-info").textContent =
      `${today.getFullYear()}년 ${today.getMonth() + 1}월 ${today.getDate()}일 · #${diffDays + 1}`;
    document.getElementById("target-sentence").textContent = todaySentence.de;

    const userInput = document.getElementById("user-input");
    const result = document.getElementById("result");

    // 1. 기존 특수문자 버튼용 (동작 유지 + 열려 있는 팝업 닫기)
    function addChar(char) {
      hideUmlautPopup();
      userInput.value += char;
      userInput.focus();
    }

    // 2. 정답 확인 (뜻 아래에 -이름- 표시)
    function checkAnswer() {
      if (userInput.value.trim() === todaySentence.de) {
        result.style.color = "green";
        result.textContent = "";

        const msg = document.createElement("span");
        msg.className = "result-line";
        msg.textContent = "정답입니다! 완벽하게 필사했어요.";

        const meaning = document.createElement("span");
        meaning.className = "result-line";
        meaning.textContent = `뜻: ${todaySentence.ko}`;

        result.append(msg, meaning);

        if (todaySentence.author) {
          const author = document.createElement("span");
          author.className = "result-line sentence-author";
          author.textContent = `-${todaySentence.author}-`;
          result.append(author);
        }
      } else {
        result.textContent = "아직 다른 부분이 있어요. 대소문자와 마침표까지 확인해 보세요!";
        result.style.color = "crimson";
      }
    }

    // 3. a, o, u, s 입력 시 글자 위에 움라우트 팝업 띄우기
    const umlautPopup = document.getElementById("umlaut-popup");
    const umlautMap = {
      a: "ä",
      A: "Ä",
      o: "ö",
      O: "Ö",
      u: "ü",
      U: "Ü",
      s: "ß"
    };

    // 방금 친 글자의 정확한 가로(X) 위치를 재기 위한 보이지 않는 측정용 요소
    const textMirror = document.createElement("span");
    textMirror.style.position = "fixed";
    textMirror.style.top = "-9999px";
    textMirror.style.left = "-9999px";
    textMirror.style.visibility = "hidden";
    textMirror.style.whiteSpace = "pre";
    textMirror.style.pointerEvents = "none";
    document.body.appendChild(textMirror);

    let activeUmlaut = null; // { index, baseChar, umlautChar, selected }

    function positionUmlautPopup() {
      if (!activeUmlaut) return;

      const style = window.getComputedStyle(userInput);
      textMirror.style.fontFamily = style.fontFamily;
      textMirror.style.fontSize = style.fontSize;
      textMirror.style.fontWeight = style.fontWeight;
      textMirror.style.fontStyle = style.fontStyle;
      textMirror.style.letterSpacing = style.letterSpacing;
      textMirror.style.wordSpacing = style.wordSpacing;

      const textBefore = userInput.value.slice(0, activeUmlaut.index);
      const textIncluding = userInput.value.slice(0, activeUmlaut.index + 1);

      textMirror.textContent = textBefore;
      const beforeWidth = textMirror.getBoundingClientRect().width;

      textMirror.textContent = textIncluding;
      const afterWidth = textMirror.getBoundingClientRect().width;

      const paddingLeft = parseFloat(style.paddingLeft) || 0;
      const borderLeft = parseFloat(style.borderLeftWidth) || 0;
      const charCenter = paddingLeft + borderLeft + (beforeWidth + afterWidth) / 2 - userInput.scrollLeft;

      // 입력창 좌우 바깥으로 튀어나가지 않도록 위치 보정
      const halfWidth = umlautPopup.offsetWidth / 2;
      const maxLeft = Math.max(halfWidth, userInput.offsetWidth - halfWidth);
      const clampedLeft = Math.min(Math.max(charCenter, halfWidth), maxLeft);

      umlautPopup.style.left = `${clampedLeft}px`;
    }

    function renderUmlautPopup() {
      if (!activeUmlaut) return;

      umlautPopup.textContent = "";

      const charSpan = document.createElement("span");
      charSpan.textContent = activeUmlaut.umlautChar;

      const hintSpan = document.createElement("span");
      hintSpan.className = "umlaut-hint";
      hintSpan.textContent = activeUmlaut.selected ? "Enter" : "Tab";

      umlautPopup.append(charSpan, hintSpan);
      umlautPopup.classList.toggle("selected", activeUmlaut.selected);
      umlautPopup.hidden = false;

      positionUmlautPopup();
    }

    function showUmlautPopup(index, baseChar) {
      activeUmlaut = {
        index,
        baseChar,
        umlautChar: umlautMap[baseChar],
        selected: false
      };
      renderUmlautPopup();
    }

    function hideUmlautPopup() {
      activeUmlaut = null;
      umlautPopup.hidden = true;
      umlautPopup.classList.remove("selected");
    }

    function applyUmlaut() {
      if (!activeUmlaut) return;

      const { index, baseChar, umlautChar } = activeUmlaut;
      const value = userInput.value;

      if (value[index] === baseChar) {
        userInput.value = value.slice(0, index) + umlautChar + value.slice(index + 1);
        userInput.setSelectionRange(index + 1, index + 1);
      }

      hideUmlautPopup();
      userInput.focus();
    }

    // 글자를 새로 입력했을 때 팝업 띄우기
    userInput.addEventListener("input", function(event) {
      if (event.isComposing) {
        hideUmlautPopup();
        return;
      }

      if (event.inputType === "insertText" && event.data && event.data.length === 1 && umlautMap[event.data]) {
        const caretPos = userInput.selectionStart;
        if (caretPos !== null && caretPos > 0) {
          showUmlautPopup(caretPos - 1, event.data);
          return;
        }
      }

      hideUmlautPopup();
    });

    // 키보드 조작 (기존 Enter 정답 확인 기능 통합)
    userInput.addEventListener("keydown", function(event) {
      if (event.isComposing) return;

      if (activeUmlaut) {
        if (event.key === "Tab" && !event.shiftKey) {
          event.preventDefault();
          if (event.repeat) return;
          activeUmlaut.selected = !activeUmlaut.selected;
          renderUmlautPopup();
          return;
        }

        if (event.key === "Enter" && activeUmlaut.selected) {
          event.preventDefault();
          applyUmlaut();
          return;
        }

        if (event.key === "Escape") {
          event.preventDefault();
          hideUmlautPopup();
          return;
        }

        // 일반 타이핑이나 Tab 없이 누른 Enter는 팝업만 닫고 원래 동작 실행
        hideUmlautPopup();
      }

      if (event.key === "Enter") {
        checkAnswer();
      }
    });

    // 팝업을 마우스·터치로 직접 눌러도 변환되게 처리
    umlautPopup.addEventListener("mousedown", function(event) {
      event.preventDefault();
      applyUmlaut();
    });

    userInput.addEventListener("click", hideUmlautPopup);
    userInput.addEventListener("blur", hideUmlautPopup);
    window.addEventListener("resize", function() {
      if (activeUmlaut) positionUmlautPopup();
    });