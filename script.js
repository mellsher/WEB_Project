const titleInput = document.getElementById('artifact-title');
const categoryInput = document.getElementById('artifact-category');
const imageInput = document.getElementById('artifact-image');
const addBtn = document.getElementById('add-btn');
const gallery = document.getElementById('gallery');
const filterInput = document.getElementById('filter-input');
const placeholder = document.getElementById('placeholder');
const errorBanner = document.getElementById('error-banner');
const categoryTabs = document.getElementById('category-tabs');
const artifactCounter = document.getElementById('artifact-counter');
const themeSwitcher = document.getElementById('theme-switcher');
const modal = document.getElementById('modal');
const modalClose = document.getElementById('modal-close');
const modalTitle = document.getElementById('modal-title');
const modalCategory = document.getElementById('modal-category');
const modalImage = document.getElementById('modal-image');
const modalDescription = document.getElementById('modal-description');
const tableContainer = document.getElementById('table-container');
const tableBody = document.getElementById('table-body');

let categories = [];
let artifacts = [];

// Инициализация - создаем кнопку "Все" при загрузке
document.addEventListener('DOMContentLoaded', () => {
    createAllTab();
});

// Создание кнопки "Все"
function createAllTab() {
    const allTab = document.createElement('div');
    allTab.classList.add('tab', 'active');
    allTab.textContent = 'Все';
    allTab.dataset.category = 'all';

    allTab.addEventListener('click', () => {
        // Снять активность с других вкладок
        document.querySelectorAll('.tab').forEach(tab => {
            if (tab.dataset.category !== 'all') {
                tab.classList.remove('active');
            }
        });

        // Сделать активной кнопку "Все"
        allTab.classList.add('active');

        // Показать все карточки
        showAllCards();
    });

    categoryTabs.appendChild(allTab);
}

// Переключение темы
themeSwitcher.addEventListener('click', () => {
    document.body.classList.toggle('dark-theme');
    themeSwitcher.textContent = document.body.classList.contains('dark-theme')
        ? 'Светлая тема'
        : 'Темная тема';
});

// Добавление карточки
addBtn.addEventListener('click', function() {
    const title = titleInput.value.trim();
    const category = categoryInput.value.trim();
    const imageUrl = imageInput.value.trim();

    // Проверка на пустые поля
    if (!title || !category || !imageUrl) {
        errorBanner.classList.add('show');

        setTimeout(() => {
            errorBanner.classList.remove('show');
        }, 3000);

        return;
    }

    errorBanner.classList.remove('show');

    // Проверка на уникальность категории
    if (!categories.includes(category)) {
        categories.push(category);
        createCategoryTab(category);

        // Снять активность с кнопки "Все"
        const allTab = document.querySelector('.tab[data-category="all"]');
        if (allTab && allTab.classList.contains('active')) {
            allTab.classList.remove('active');
        }
    }

    // Создание объекта артефакта
    const artifact = {
        id: Date.now(),
        title,
        category,
        imageUrl,
        createdAt: new Date().toLocaleString()
    };

    artifacts.push(artifact);
    createCard(artifact);
    addToTable(artifact); // ДОБАВЛЕНО: добавляем в таблицу

    // Очистка инпутов
    titleInput.value = '';
    categoryInput.value = '';
    imageInput.value = '';

    // Скрыть placeholder
    placeholder.classList.add('hidden');

    // Обновить счетчик
    updateCounter();
});

// Создание вкладки категории
function createCategoryTab(category) {
    const tab = document.createElement('div');
    tab.classList.add('tab');
    tab.textContent = category;
    tab.dataset.category = category;

    tab.addEventListener('click', () => {
        // Снять активность со всех вкладок
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));

        // Добавить активный класс текущей вкладке
        tab.classList.add('active');

        // Фильтрация по категории
        filterByCategory(category);
    });

    categoryTabs.appendChild(tab);
}

// Фильтрация по категории
function filterByCategory(category) {
    const cards = document.querySelectorAll('.card');
    cards.forEach(card => {
        const cardCategory = card.querySelector('.card-category').textContent;
        if (cardCategory === category) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

// Показать все карточки
function showAllCards() {
    const cards = document.querySelectorAll('.card');
    cards.forEach(card => {
        card.style.display = 'block';
    });
}

// Создание карточки
function createCard(artifact) {
    const card = document.createElement('div');
    card.classList.add('card');
    card.dataset.id = artifact.id;

    // Заполнение содержимого карточки
    card.innerHTML = `
        <img src="${artifact.imageUrl}" alt="${artifact.title}" class="card-image" onerror="this.src='https://via.placeholder.com'">
        <div class="card-content">
            <h3 class="card-title">${artifact.title}</h3>
            <span class="card-category">${artifact.category}</span>
            <div class="card-actions">
                <button class="favorite-btn">В избранное</button>
                <button class="delete-btn">Удалить</button>
            </div>
        </div>
    `;

    // Добавление в DOM
    gallery.appendChild(card);

    // Обработчики событий для карточки
    const deleteBtn = card.querySelector('.delete-btn');
    const favoriteBtn = card.querySelector('.favorite-btn');

    // Удаление карточки
    deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();

        const tableRow = document.querySelector(`#table-body tr[data-id="${artifact.id}"]`);
        if (tableRow) {
            tableRow.remove();
        }

        card.remove();
        artifacts = artifacts.filter(a => a.id !== artifact.id);
        checkEmptyGallery();
        updateCounter();

        // Проверить, нужно ли удалить вкладку категории
        checkCategoryTab(artifact.category);
    });

    // Избранное
    favoriteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (card.classList.contains('favorite')) {
            card.classList.remove('favorite');
            favoriteBtn.textContent = 'В избранное';
        } else {
            card.classList.add('favorite');
            favoriteBtn.textContent = 'Убрать из избранного';
        }
    });

    // Клик по карточке для открытия модального окна
    card.addEventListener('click', () => {
        openModal(artifact);
    });

    // Подсветка при наведении
    card.addEventListener('mouseover', () => {
        card.classList.add('highlighted');
    });

    card.addEventListener('mouseout', () => {
        card.classList.remove('highlighted');
    });
}

// Открытие модального окна
function openModal(artifact) {
    modalTitle.textContent = artifact.title;
    modalCategory.textContent = artifact.category;
    modalImage.src = artifact.imageUrl;
    modalImage.alt = artifact.title;
    modalDescription.textContent = `Артефакт добавлен: ${artifact.createdAt}`;
    modal.style.display = 'flex';
}

// Закрытие модального окна
modalClose.addEventListener('click', () => {
    modal.style.display = 'none';
});

// Закрытие модального окна при клике вне его
window.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.style.display = 'none';
    }
});

// Проверка категорийной вкладки
function checkCategoryTab(category) {
    const cardsInCategory = artifacts.filter(a => a.category === category);
    if (cardsInCategory.length === 0) {
        // Удалить категорию из массива
        categories = categories.filter(c => c !== category);

        // Удалить вкладку
        const tabToRemove = document.querySelector(`.tab[data-category="${category}"]`);
        if (tabToRemove) {
            tabToRemove.remove();

            // Если удалили последнюю категорию, активировать кнопку "Все"
            if (categories.length === 0) {
                const allTab = document.querySelector('.tab[data-category="all"]');
                if (allTab) {
                    allTab.classList.add('active');
                }
            }
        }
    }
}

// Фильтрация по вводу
filterInput.addEventListener('input', () => {
    const value = filterInput.value.toLowerCase();
    const cards = document.querySelectorAll('.card');

    cards.forEach(card => {
        const category = card.querySelector('.card-category').textContent.toLowerCase();
        const title = card.querySelector('.card-title').textContent.toLowerCase();

        if (category.includes(value) || title.includes(value)) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
});

// Проверка пустой галереи
function checkEmptyGallery() {
    const cards = document.querySelectorAll('.card');
    if (cards.length === 0) {
        placeholder.classList.remove('hidden');

        // Скрыть все вкладки кроме "Все"
        document.querySelectorAll('.tab').forEach(tab => {
            if (tab.dataset.category !== 'all') {
                tab.style.display = 'none';
            }
        });
    } else {
        // Показать все вкладки
        document.querySelectorAll('.tab').forEach(tab => {
            tab.style.display = 'block';
        });
    }
}

// Обновление счетчика
function updateCounter() {
    artifactCounter.textContent = artifacts.length;
}

// Добавление артефакта в таблицу
function addToTable(artifact) {
    const row = document.createElement('tr');
    row.dataset.id = artifact.id;

    row.innerHTML = `
        <td>${artifact.title}</td>
        <td>${artifact.category}</td>
        <td><button class="select-btn">Выбрать</button></td>
    `;

    const selectBtn = row.querySelector('.select-btn');
    selectBtn.addEventListener('click', function(e) {
        e.stopPropagation(); // Предотвращаем всплытие события

        const isSelected = row.classList.contains('selected');

        // Переключение состояния выделения
        if (isSelected) {
            row.classList.remove('selected');
            row.dataset.selected = 'false';
            selectBtn.textContent = 'Выбрать';
        } else {
            row.classList.add('selected');
            row.dataset.selected = 'true';
            selectBtn.textContent = 'Выбрано';
        }
    });

    tableBody.appendChild(row);
}

// Выделение карточки в галерее
function highlightCard(artifactId) {
    // Убрать выделение со всех карточек
    document.querySelectorAll('.card').forEach(card => {
        card.classList.remove('highlighted');
    });

    // Найти и выделить нужную карточку
    const cardToHighlight = document.querySelector(`.card[data-id="${artifactId}"]`);
    if (cardToHighlight) {
        cardToHighlight.classList.add('highlighted');
        cardToHighlight.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}
