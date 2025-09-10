const IMG_HEART_INACTIVE = "./images/heart%20inactive.png";
const IMG_HEART_ACTIVE = "./images/heart%20active.png";
const IMG_TRASH = "./images/trash.png";
const IMG_CHECKBOX_INACT = "./images/checkbox%20inactive.png";
const IMG_CHECKBOX_ACT = "./images/checkbox%20active.png";

const MOCK_NOTES = [];

const model = {
  notes: MOCK_NOTES,

  addNote(title, description, color) {
    const newNote = {
      id: new Date().getTime(),
      title,
      description: description,
      color,
      isFavorite: false,
    };
    this.notes.push(newNote);
    view.renderNotes(this.notes);
  },

  deleteNote(noteId) {
    this.notes = this.notes.filter((n) => n.id !== noteId);
    view.renderNotes(this.notes);
  },

  toggleFavorite(noteId) {
    this.notes = this.notes.map((n) => {
      if (n.id === noteId) n.isFavorite = !n.isFavorite;
      return n;
    });
    view.renderNotes(this.notes);
  },
};

const view = {
  notesContainer: document.querySelector(".notes-container"),
  noNotesContainer: document.querySelector(".no-notes"),
  noteTitleInput: document.querySelector(".new-note"),
  noteDescriptionInput: document.querySelector(".note-desc"),
  colorOptions: document.querySelectorAll(".circle"),
  selectedColor: "#f3db7d",
  favoriteNotes: document.createElement("div"),

  init() {
    // выбранный цвет по умолчанию

    // блок "Показать только избранные", пока что скрыт

    this.favoriteNotes.className = "favorite-notes";
    this.favoriteNotes.style.display = "none";
    this.favoriteNotes.innerHTML = `
            <div style="display:flex;align-items:center;justify-content:flex-end;gap:8px; margin-right: 60px;">
                <img class="favorite-checkbox" src="${IMG_CHECKBOX_INACT}" style="cursor:pointer">
                <span>Показать только избранные заметки</span>
            </div>
        `;
    this.showOnlyFavorites = false; // флаг фильтра избранного

    const notesSection = document.querySelector(".card-section");
    if (notesSection && notesSection.parentElement) {
      notesSection.parentElement.insertBefore(favoriteNotes, notesSection);
    }

    // избранное-неизбранное
    this.favoriteCheckbox = favoriteNotes.querySelector(".favorite-checkbox");
    this.favoriteCheckbox.addEventListener("click", (event) => {
      this.showOnlyFavorites = !this.showOnlyFavorites;
      this.favoriteCheckbox.src = this.showOnlyFavorites
        ? IMG_CHECKBOX_ACT
        : IMG_CHECKBOX_INACT;

      this.renderNotes(model.notes);
    });

    // выбор цвета, кружки
    this.colorOptions.forEach((circle) => {
      circle.addEventListener("click", (event) => {
        this.colorOptions.forEach((c) => c.classList.remove("selected"));
        circle.classList.add("selected");
        if (circle.classList.contains("yellow")) this.selectedColor = "#f3db7d";
        else if (circle.classList.contains("green"))
          this.selectedColor = "#c2f37d";
        else if (circle.classList.contains("blue"))
          this.selectedColor = "#7de1f3";
        else if (circle.classList.contains("red"))
          this.selectedColor = "#f37d7d";
        else if (circle.classList.contains("purple"))
          this.selectedColor = "#e77df3";
      });
    });

    // Обработчик формы (кнопка типа submit)
    const form = document.querySelector(".form");
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      controller.addNote(
        this.noteTitleInput.value.trim(),
        this.noteDescriptionInput.value.trim(),
        this.selectedColor,
      );

      // очистка формы и сброс на цвет по умолчанию
      this.noteTitleInput.value = "";
      this.noteDescriptionInput.value = "";
      this.colorOptions.forEach((c) => c.classList.remove("selected"));
      document.querySelector(".circle.yellow").classList.add("selected");
    });

    // контейнер для уведомлений
    this.notificationContainer = document.createElement("div");
    this.notificationContainer.style.position = "absolute";
    this.notificationContainer.style.bottom = "20px";
    this.notificationContainer.style.right = "0px";
    this.notificationContainer.style.marginRight = "60px";
    this.notificationContainer.style.color = "white";
    this.notificationContainer.style.padding = "10px 20px";
    this.notificationContainer.style.borderRadius = "6px";
    this.notificationContainer.style.display = "flex";
    this.notificationContainer.style.flexDirection = "column";
    this.notificationContainer.style.gap = "10px";
    this.notificationContainer.style.zIndex = "1";
    document.body.append(this.notificationContainer);

    this.renderNotes(model.notes);
  },

  renderNotes(notes) {
    this.notesContainer.innerHTML = "";

    // если нет записей
    if (!notes || notes.length === 0) {
      this.noNotesContainer.style.display = "block";
      // скрываем блок избранного, т.к. нет записей
      this.favoriteNotes.style.display = "none";
      this.showOnlyFavorites = false;

      // обновляем счетчик на 0
      this.updateNotesCounter([]);
      return;
    } else {
      this.noNotesContainer.style.display = "none";
    }

    // если включён фильтр избранных заметок — показываем только избранные
    const notesToRender = this.showOnlyFavorites
      ? notes.filter((n) => n.isFavorite)
      : notes;

    // если фильтр включён и нет избранных
    if (this.showOnlyFavorites && notesToRender.length === 0) {
      this.notesContainer.innerHTML =
        '<p style="width:100%;text-align:center;">Нет избранных заметок</p>';
      return;
    }

    // рендер карточек
    notesToRender.forEach((note) => {
      const card = document.createElement("div");
      card.innerHTML = `
                <div class="card-wrapper" id="${note.id}">
                    <div class="card-header" style="background: ${note.color};">
                        <h2 class="card-title">${note.title}</h2>
                        <div class="card-header-images">
                            <img src="${note.isFavorite ? IMG_HEART_ACTIVE : IMG_HEART_INACTIVE}" alt="" class="favorite" style="cursor:pointer">
                            <img src="${IMG_TRASH}" alt="" class="remove" style="cursor:pointer">
                        </div>
                    </div>
                    <p class="card-description">${note.description}</p>
                </div>
            `;
      this.notesContainer.append(card);

      // избранное
      const fav = card.querySelector(".favorite");
      fav.addEventListener("click", () => {
        controller.toggleFavorite(note.id);
      });

      // удаление
      const del = card.querySelector(".remove");
      del.addEventListener("click", (e) => {
        const id = +e.target.closest(".card-wrapper").id;
        controller.deleteNote(id);
      });
    });

    // показываем блок "показать только избранные", если есть хотя бы одна заметка
    if (model.notes.length > 0) {
      this.favoriteNotes.style.display = "block";
    }

    this.updateNotesCounter(notesToRender);
  },

  showFavoriteNotesBlock() {
    this.favoriteNotes.style.display = "block";
  },

  // показываем отдельную нотификацию
  showNotificationRed(message) {
    const notification = document.createElement("div");
    notification.textContent = message;
    notification.style.background = "red";
    notification.style.color = "white";
    notification.style.padding = "10px 20px";
    notification.style.marginBottom = "10px";
    notification.style.borderRadius = "6px";
    notification.style.fontWeight = "bold";
    notification.style.display = "block";
    notification.style.opacity = "1";
    notification.style.transition = "opacity 0.5s ease";

    this.notificationContainer.append(notification);

    // начинает затухать
    setTimeout(() => {
      notification.style.opacity = "0";
    }, 2500);

    // удаляется
    setTimeout(() => {
      notification.remove();
    }, 3000);
  },

  showNotificationGreen(message) {
    const notification = document.createElement("div");
    notification.textContent = message;
    notification.style.background = "green";
    notification.style.color = "white";
    notification.style.padding = "10px 20px";
    notification.style.marginBottom = "10px";
    notification.style.borderRadius = "6px";
    notification.style.fontWeight = "bold";
    notification.style.display = "block";
    notification.style.opacity = "1";
    notification.style.transition = "opacity 0.5s ease";

    this.notificationContainer.append(notification);

    // начинает затухать
    setTimeout(() => {
      notification.style.opacity = "0";
    }, 2500);

    // удаляется
    setTimeout(() => {
      notification.remove();
    }, 3000);
  },

  // счетчик заметок
  updateNotesCounter(notesToRender) {
    const notesCounter = document.querySelector(".notes-count");
    if (notesCounter) {
      notesCounter.textContent = `Всего заметок: ${notesToRender.length}`;
    }
  },
};

// контроллер — вызывает методы модели
const controller = {
  addNote(title, description, color) {
    if (!title || !description) {
      view.showNotificationRed("Пожалуйста, заполните все поля!");
      return;
    }

    let error = false;
    if (title.length > 50) {
      view.showNotificationRed("Максимальная длина заголовка - 50 символов");
      error = true;
    }

    if (description.length > 200) {
      view.showNotificationRed("Максимальная длина описания - 200 символов");
      error = true;
    }

    if (error === true) return;

    model.addNote(title, description, color);
    // показываем блок "показать избранные" после добавления первой заметки
    view.showFavoriteNotesBlock();
    view.showNotificationGreen("Заметка успешно добавлена!");
  },

  deleteNote(noteId) {
    model.deleteNote(noteId);
    view.showNotificationGreen("Заметка удалена!");
  },

  toggleFavorite(noteId) {
    model.toggleFavorite(noteId);
  },
};

view.init();
