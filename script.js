const RENDER_EVENT = "render-book";
const STORAGE_KEY = "BOOKSHELF_APPS";
const SAVED_EVENT = "saved-book";
const MOVED_EVENT = "moved-book";
const DELETED_EVENT = "deleted-book";
const UPDATED_EVENT = "updated-book";
const books = [];

const isStorageExist = () => {
  if (typeof Storage === "undefined") {
    alert("Browser kamu tidak mendukung web storage");
    return false;
  }
  return true;
};

document.addEventListener(RENDER_EVENT, () => {
  const unfinishedBook = document.getElementById("belumDibaca");
  unfinishedBook.innerHTML = "";

  const finishedBook = document.getElementById("sudahDibaca");
  finishedBook.innerHTML = "";

  for (const bookItem of books) {
    const bookElement = makeBookElement(bookItem);
    if (!bookItem.isComplete) {
      unfinishedBook.append(bookElement);
    } else {
      finishedBook.append(bookElement);
    }
  }

  searchBook();
});

const loadDataFromStorage = () => {
  const data = JSON.parse(localStorage.getItem(STORAGE_KEY));

  if (data !== null) {
    for (const item of data) {
      books.push(item);
    }
  }

  document.dispatchEvent(new Event(RENDER_EVENT));
};

const persistBooks = (eventName) => {
  if (isStorageExist()) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
    document.dispatchEvent(new Event(eventName));
  }
};

const showToast = (message) => {
  const elementCustomAlert = document.createElement("div");
  elementCustomAlert.classList.add("alert");
  elementCustomAlert.innerText = message;

  document.body.insertBefore(elementCustomAlert, document.body.children[0]);
  setTimeout(() => {
    elementCustomAlert.remove();
  }, 3000);
};

document.addEventListener(SAVED_EVENT, () => showToast("Saved"));
document.addEventListener(MOVED_EVENT, () => showToast("Moved"));
document.addEventListener(DELETED_EVENT, () => showToast("Deleted"));
document.addEventListener(UPDATED_EVENT, () => showToast("Updated"));

const getBookFormFields = () => ({
  title: document.getElementById("judul"),
  author: document.getElementById("penulis"),
  year: document.getElementById("tahun"),
  isComplete: document.getElementById("isRead"),
});

const readBookForm = () => {
  const fields = getBookFormFields();
  return {
    title: fields.title.value.trim(),
    author: fields.author.value.trim(),
    year: Number(fields.year.value),
    isComplete: fields.isComplete.checked,
  };
};

const resetBookForm = () => {
  const fields = getBookFormFields();
  fields.title.value = "";
  fields.author.value = "";
  fields.year.value = "";
  fields.isComplete.checked = false;
};

const addBook = () => {
  books.push({ id: +new Date(), ...readBookForm() });
  resetBookForm();

  document.dispatchEvent(new Event(RENDER_EVENT));
  persistBooks(SAVED_EVENT);
};

let editingBookId = null;

const setFormMode = (isEditing) => {
  document.getElementById("formTitle").innerText = isEditing
    ? "Ubah Data Buku"
    : "Masukkan Buku Baru";
  document.querySelector(".submit-btn").innerText = isEditing
    ? "Perbarui"
    : "Simpan";
  document
    .querySelector(".cancel-edit-btn")
    .classList.toggle("hidden", !isEditing);
};

const startEditBook = (bookId) => {
  const bookTarget = findBook(bookId);

  if (bookTarget == null) return;

  const fields = getBookFormFields();
  fields.title.value = bookTarget.title;
  fields.author.value = bookTarget.author;
  fields.year.value = bookTarget.year;
  fields.isComplete.checked = bookTarget.isComplete;

  editingBookId = bookId;
  setFormMode(true);
  fields.title.focus();
};

const stopEditBook = () => {
  editingBookId = null;
  resetBookForm();
  setFormMode(false);
};

const updateBook = () => {
  const bookTarget = findBook(editingBookId);

  if (bookTarget == null) {
    stopEditBook();
    return;
  }

  Object.assign(bookTarget, readBookForm());
  stopEditBook();

  document.dispatchEvent(new Event(RENDER_EVENT));
  persistBooks(UPDATED_EVENT);
};

const makeActionButton = (label, className, onClick) => {
  const button = document.createElement("button");
  button.type = "button";
  button.classList.add(className);
  button.innerText = label;
  button.addEventListener("click", onClick);
  return button;
};

const makeBookElement = (bookObject) => {
  const elementBookYear = document.createElement("span");
  elementBookYear.innerText = `(${bookObject.year})`;

  const elementBookTitle = document.createElement("p");
  elementBookTitle.classList.add("item-title");
  elementBookTitle.append(`${bookObject.title} `, elementBookYear);

  const elementBookAuthor = document.createElement("p");
  elementBookAuthor.classList.add("item-writer");
  elementBookAuthor.innerText = bookObject.author;

  const descContainer = document.createElement("div");
  descContainer.classList.add("item-desc");
  descContainer.append(elementBookTitle, elementBookAuthor);

  const toggleBtn = bookObject.isComplete
    ? makeActionButton("Belum selesai", "kembalikan-btn", () =>
        returnBookFromFinished(bookObject.id)
      )
    : makeActionButton("Selesai", "selesai-btn", () =>
        addBookToFinished(bookObject.id)
      );

  const editBtn = makeActionButton("Ubah", "ubah-btn", () =>
    startEditBook(bookObject.id)
  );

  const deleteBtn = makeActionButton("Hapus", "hapus-btn", () => {
    if (confirm(`Hapus "${bookObject.title}" dari rak?`)) {
      deleteBook(bookObject.id);
    }
  });

  const actionContainer = document.createElement("div");
  actionContainer.classList.add("item-action");
  actionContainer.append(toggleBtn, editBtn, deleteBtn);

  const container = document.createElement("div");
  container.classList.add("item");
  container.setAttribute("id", `book-${bookObject.id}`);
  container.append(descContainer, actionContainer);

  return container;
};

const addBookToFinished = (bookId) => {
  const bookTarget = findBook(bookId);

  if (bookTarget == null) return;

  bookTarget.isComplete = true;
  document.dispatchEvent(new Event(RENDER_EVENT));
  persistBooks(MOVED_EVENT);
};

const returnBookFromFinished = (bookId) => {
  const bookTarget = findBook(bookId);

  if (bookTarget == null) return;

  bookTarget.isComplete = false;
  document.dispatchEvent(new Event(RENDER_EVENT));
  persistBooks(MOVED_EVENT);
};

const deleteBook = (bookId) => {
  const bookTarget = findBookIndex(bookId);

  if (bookTarget === -1) return;

  if (editingBookId === bookId) stopEditBook();

  books.splice(bookTarget, 1);
  document.dispatchEvent(new Event(RENDER_EVENT));
  persistBooks(DELETED_EVENT);
};

const findBook = (bookId) =>
  books.find((bookItem) => bookItem.id === bookId) ?? null;

const findBookIndex = (bookId) =>
  books.findIndex((bookItem) => bookItem.id === bookId);

document.addEventListener("DOMContentLoaded", () => {
  if (isStorageExist()) {
    loadDataFromStorage();
  }

  const simpanForm = document.getElementById("formDataBuku");
  simpanForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (editingBookId === null) {
      addBook();
    } else {
      updateBook();
    }
  });

  document
    .querySelector(".cancel-edit-btn")
    .addEventListener("click", stopEditBook);

  const searchForm = document.getElementById("formSearch");
  searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    searchBook();
  });

  const resetBtn = document.querySelector(".reset-btn");
  resetBtn.addEventListener("click", () => {
    document.getElementById("pencarian").value = "";
    searchBook();
  });
});

const searchBook = () => {
  const searchInput = document.getElementById("pencarian").value.toLowerCase();
  const bookItems = document.getElementsByClassName("item");

  for (let i = 0; i < bookItems.length; i++) {
    const itemTitle = bookItems[i].querySelector(".item-title");
    if (itemTitle.textContent.toLowerCase().includes(searchInput)) {
      bookItems[i].classList.remove("hidden");
    } else {
      bookItems[i].classList.add("hidden");
    }
  }
};
