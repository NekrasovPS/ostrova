/**
 * PhoneMask — кастомная маска для телефона
 * Формат: +7 (XXX) XXX - XX - XX
 */
class PhoneMask {
  constructor(inputElement) {
    this.input = inputElement;
    this.prefix = "+7 (";
    this.maxDigits = 10; // Только цифры ПОСЛЕ префикса +7

    this.previousValue = "";
    this.previousDigits = "";

    this.bindEvents();
  }

  /**
   * Привязка событий (Опираемся на нативный `input` для 100% поддержки мобилок)
   */
  bindEvents() {
    this.input.addEventListener("input", this.handleInput.bind(this));
    this.input.addEventListener("keydown", this.handleKeydown.bind(this));
    this.input.addEventListener("focus", this.handleFocus.bind(this));
    this.input.addEventListener("blur", this.handleBlur.bind(this));
  }

  /**
   * Обработчик ввода (Срабатывает при печати, вставке, удалении)
   */
  handleInput() {
    const rawValue = this.input.value;
    let cursorPosition = this.input.selectionStart;

    // Получаем чистые цифры
    let digits = this.getCleanDigits(rawValue);

    // 🔥 БЛОКИРОВКА БЕСКОНЕЧНОГО ВВОДА:
    // Если длина превысила максимум (10 цифр)
    if (digits.length > this.maxDigits) {
      // Если юзер попытался напечатать символ, когда маска УЖЕ была полная
      if (
        this.previousDigits &&
        digits.length === this.previousDigits.length + 1 &&
        this.previousDigits.length === this.maxDigits
      ) {
        // Откатываем ввод назад
        this.input.value = this.previousValue;
        // Возвращаем курсор на место (минус 1, т.к. юзер напечатал символ)
        this.input.setSelectionRange(cursorPosition - 1, cursorPosition - 1);
        return;
      } else {
        // Если юзер вставил огромный текст из буфера — просто обрезаем до 10
        digits = digits.slice(0, this.maxDigits);
      }
    }

    // Высчитываем, сколько цифр было ДО курсора (спасает от прыжков курсора)
    const digitsBeforeCursor = this.getCleanDigits(
      rawValue.substring(0, cursorPosition),
    ).length;

    // Форматируем и записываем
    this.input.value = this.format(digits);

    // Сохраняем состояние для будущих проверок
    this.previousValue = this.input.value;
    this.previousDigits = digits;

    // Восстанавливаем позицию курсора строго после введенной цифры
    this.setCursorByDigitIndex(digitsBeforeCursor);
  }

  /**
   * Обработчик клавиш (Умный фикс для Backspace)
   */
  handleKeydown(event) {
    // Решаем проблему залипания курсора при удалении пробелов, скобок и дефисов
    if (event.key === "Backspace") {
      const start = this.input.selectionStart;
      const end = this.input.selectionEnd;
      const val = this.input.value;

      // Если нет выделения и мы не удаляем сам префикс
      if (start === end && start > this.prefix.length) {
        // Если символ перед курсором — разделитель (не цифра и не '_')
        if (/[^0-9_]/.test(val[start - 1])) {
          event.preventDefault();

          // Ищем индекс реальной цифры перед этим разделителем
          let i = start - 1;
          while (i >= this.prefix.length && /[^0-9_]/.test(val[i])) {
            i--;
          }

          // Удаляем именно цифру, минуя разделители
          if (i >= this.prefix.length) {
            this.input.value = val.substring(0, i) + val.substring(i + 1);
            this.input.setSelectionRange(i, i);
            this.input.dispatchEvent(new Event("input")); // Перезапускаем форматирование
          }
        }
      }
    }
  }

  /**
   * Фокус — ставим шаблон маски и переносим курсор в первую пустую ячейку
   */
  handleFocus() {
    if (!this.input.value) {
      this.input.value = this.format("");
      this.previousValue = this.input.value;
      this.previousDigits = "";
    }

    setTimeout(() => {
      const firstUnderscore = this.input.value.indexOf("_");
      const cursor = this.input.selectionStart;

      // Если кликнули в конец пустой маски — перекидываем курсор к первому пропуску
      if (firstUnderscore !== -1 && cursor > firstUnderscore) {
        this.input.setSelectionRange(firstUnderscore, firstUnderscore);
      } else if (cursor < this.prefix.length) {
        // Защита от клика внутрь "+7 ("
        this.input.setSelectionRange(this.prefix.length, this.prefix.length);
      }
    }, 10);
  }

  /**
   * Потеря фокуса — очищаем мусор, если юзер ничего не ввел
   */
  handleBlur() {
    const digits = this.getCleanDigits(this.input.value);
    if (digits.length === 0) {
      this.input.value = "";
      this.previousValue = "";
      this.previousDigits = "";
    }
  }

  /**
   * Парсер: вытаскивает только чистые 10 цифр номера
   */
  getCleanDigits(value) {
    if (!value) return "";

    // Отрезаем стартовые префиксы, если они есть
    if (value.startsWith("+7")) {
      value = value.slice(2);
    } else if (value.startsWith("7") || value.startsWith("8")) {
      value = value.slice(1);
    }

    // Удаляем все, кроме цифр
    let digits = value.replace(/\D/g, "");
    return digits.slice(0, this.maxDigits);
  }

  /**
   * Рендер маски под формат: +7 (XXX) XXX - XX - XX
   */
  format(digits) {
    if (!digits) return this.prefix + "___) ___ - __ - __";

    let result = this.prefix;
    const groups = [3, 3, 2, 2]; // Группировка: 3-3-2-2
    const separators = [") ", " - ", " - "];
    let digitIndex = 0;

    for (let i = 0; i < groups.length; i++) {
      const groupSize = groups[i];
      const chunk = digits.slice(digitIndex, digitIndex + groupSize);

      if (chunk.length > 0) {
        result += chunk;
        // Добиваем подчеркиваниями, если группа не полная
        if (chunk.length < groupSize) {
          result += "_".repeat(groupSize - chunk.length);
        }
      } else {
        result += "_".repeat(groupSize);
      }

      // Добавляем разделитель
      if (i < separators.length) {
        result += separators[i];
      }

      digitIndex += groupSize;
    }

    return result;
  }

  /**
   * Точечное управление курсором (Защита от прыжков)
   */
  setCursorByDigitIndex(digitIndex) {
    const val = this.input.value;
    let currentDigitCount = 0;
    let cursorPosition = this.prefix.length;

    if (digitIndex === 0) {
      this.input.setSelectionRange(cursorPosition, cursorPosition);
      return;
    }

    // Ищем позицию курсора после N-ой введенной цифры
    for (let i = this.prefix.length; i < val.length; i++) {
      if (/\d/.test(val[i])) {
        currentDigitCount++;
      }
      if (currentDigitCount === digitIndex) {
        cursorPosition = i + 1;
        break;
      }
    }

    // Автоматически перепрыгиваем через пробелы, дефисы и скобки (но не через _)
    while (cursorPosition < val.length && /[^0-9_]/.test(val[cursorPosition])) {
      cursorPosition++;
    }

    this.input.setSelectionRange(cursorPosition, cursorPosition);
  }

  /**
   * Получает чистый номер для отправки на бэкенд
   */
  getCleanValue() {
    return "+7" + this.getCleanDigits(this.input.value);
  }

  /**
   * Проверка валидности
   */
  isValid() {
    return this.getCleanDigits(this.input.value).length === this.maxDigits;
  }
}

// Инициализация удалена: PhoneMask теперь создаётся в рамках формы.

//# sourceMappingURL=mask.js.map
