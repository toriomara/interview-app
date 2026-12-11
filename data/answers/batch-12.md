=== js-browser-006 ===
[SHORT]
`.innerHTML` возвращает или заменяет только внутреннее HTML-содержимое элемента (без самого тега), а `.outerHTML` — весь HTML элемента целиком, включая его собственный открывающий и закрывающий теги. При записи в `.outerHTML` исходный узел в DOM заменяется новым, но старая JS-переменная продолжает ссылаться на отсоединённый элемент.

[DETAILED]
Оба свойства принадлежат интерфейсу `Element` и работают с HTML-разметкой в виде строки, но отличаются границами охвата.

- **Чтение:** `element.innerHTML` сериализует в строку только потомков элемента. `element.outerHTML` включает сам элемент, его атрибуты и всех потомков.
- **Запись:** присваивание в `innerHTML` парсит строку и заменяет дочерние узлы внутри текущего элемента — сам `element` остаётся в DOM, и его обработчики событий сохраняются. Присваивание в `outerHTML` заменяет сам `element` в родительском узле на новые узлы, полученные из строки.

```html
<div id="box"><p>Привет</p></div>
```
```js
const box = document.getElementById('box');
console.log(box.innerHTML); // '<p>Привет</p>'
console.log(box.outerHTML); // '<div id="box"><p>Привет</p></div>'

box.outerHTML = '<section id="box"><span>Обновлено</span></section>';
// В DOM теперь <section>, но переменная box всё ещё хранит старый <div>!
console.log(box.tagName); // 'DIV'
```

**Нюансы и подводные камни:**
1. Присвоение `outerHTML` у элемента без родителя (например, созданного через `document.createElement`, но ещё не вставленного в DOM) выбросит `NoModificationAllowedError` или не даст видимого эффекта, а у корневого `document.documentElement` в современных браузерах заблокировано.
2. Перезапись `innerHTML += '...'` уничтожает и заново создаёт всех потомков, сбрасывая их обработчики и состояние (например, выделение или фокус). Для дописывания лучше использовать `insertAdjacentHTML`.
3. Оба свойства при записи ненадёжных данных создают риск **XSS-уязвимости**. В отличие от `<script>` в `innerHTML` (который не исполняется при вставке), inline-атрибуты вроде `<img src=x onerror="alert(1)">` сработают. Для текста безопаснее `textContent`.

=== js-browser-007 ===
[SHORT]
Обычно элемент создают через `document.createElement(tag)` (или парсят HTML через `insertAdjacentHTML`), настраивают атрибуты и текст, а затем вставляют в DOM современными методами `append`, `prepend`, `before`, `after` или классическим `appendChild`. Для массовой вставки используют `DocumentFragment`, чтобы сократить число перерисовок.

[DETAILED]
В браузерном JavaScript есть несколько способов динамически добавить элементы на страницу, выбор зависит от задачи (безопасность, производительность, удобство).

**1. Создание узла через DOM API (безопасный и гибкий способ):**
```js
const card = document.createElement('div');
card.className = 'card';
card.textContent = 'Новая карточка';

const container = document.querySelector('.list');
container.append(card); // или prepend, before, after, replaceWith
```
- `append()` / `prepend()` вставляют узлы или строки (как текстовые узлы) в конец/начало элемента и принимают несколько аргументов.
- `before()` / `after()` вставляют узлы до или после целевого элемента.
- Устаревшие аналоги `appendChild()` и `insertBefore()` принимают только один DOM-узел и возвращают вставленный узел (у `append` возвращаемое значение `undefined`).

**2. Вставка HTML-строки:**
```js
container.insertAdjacentHTML('beforeend', '<li class="item">Пункт</li>');
```
`insertAdjacentHTML` (позиции `'beforebegin'`, `'afterbegin'`, `'beforeend'`, `'afterend'`) не пересоздаёт существующих соседей в отличие от `innerHTML += ...`, поэтому быстрее и не ломает уже навешанные обработчики. Но требует санитизации пользовательского ввода из-за риска XSS. Также есть `insertAdjacentElement` и `insertAdjacentText`.

**3. Пакетная вставка через `DocumentFragment`:**
```js
const fragment = document.createDocumentFragment();
for (let i = 0; i < 100; i++) {
  const li = document.createElement('li');
  li.textContent = `Элемент ${i}`;
  fragment.append(li);
}
container.append(fragment); // одна операция вставки в живой DOM
```
`DocumentFragment` собирает узлы в памяти, а при вставке в DOM переносит только своё содержимое (сам фрагмент исчезает). Современные `container.append(...items)` с оператором spread дают похожий эффект единого коммита в DOM.

=== js-browser-008 ===
[SHORT]
События в JavaScript делятся на стандартные браузерные (мышь, клавиатура, указатель, формы, фокус, загрузка/жизненный цикл документа, буфер обмена, анимации и переходы, сетевые/медиа события) и пользовательские (`CustomEvent`). Технически они также различаются по способности всплывать (`bubbles`) и отменяться (`cancelable`).

[DETAILED]
В спецификациях DOM и HTML события организованы в иерархию классов, наследующихся от базового `Event`. На практике их удобно классифицировать по источнику и назначению:

- **События мыши (`MouseEvent`):** `click`, `dblclick`, `mousedown`, `mouseup`, `mousemove`, `contextmenu`, `mouseenter`/`mouseleave` (не всплывают), `mouseover`/`mouseout` (всплывают).
- **События указателя (`PointerEvent`):** `pointerdown`, `pointermove`, `pointerup`, `pointercancel` — унифицируют мышь, тач-экран и стилус.
- **События касания (`TouchEvent`):** `touchstart`, `touchmove`, `touchend`, `touchcancel` (актуальны для мобильных сценариев, хотя чаще заменяются на `PointerEvent`).
- **События клавиатуры (`KeyboardEvent`):** `keydown`, `keyup` (устаревшее `keypress` использовать не рекомендуется).
- **События фокуса (`FocusEvent`):** `focus` и `blur` (не всплывают), `focusin` и `focusout` (всплывают).
- **События форм и ввода (`InputEvent`, `SubmitEvent`, `Event`):** `input`, `change`, `submit`, `reset`, `invalid`.
- **События окна и документа:** `DOMContentLoaded`, `load`, `beforeunload`, `unload`, `pageshow`/`pagehide`, `resize`, `scroll`, `visibilitychange`.
- **Анимации, переходы и медиа:** `transitionend`, `animationstart`, `animationend`, `play`, `pause`, `ended`.
- **Drag & Drop и буфер обмена:** `dragstart`, `dragover`, `drop`, `copy`, `cut`, `paste`.
- **Пользовательские события:** `new Event('...')` и `new CustomEvent('...', { detail })`.

**Важные нюансы:**
1. Не все события всплывают: например, `focus`, `blur`, `mouseenter`, `mouseleave`, `scroll`, `load` не проходят фазу всплытия наверх по дереву (но их можно перехватить на фазе погружения `capture: true`).
2. Некоторые события нельзя отменить через `preventDefault()` (`event.cancelable === false`), например `scroll` или `unload`.

=== js-browser-009 ===
[SHORT]
Основной и рекомендуемый способ — метод `element.addEventListener(type, listener, options)`. Устаревшие альтернативы — присваивание DOM-свойства (`element.onclick = fn`) и HTML-атрибуты (`onclick="..."`), которые ограничены одним обработчиком и хуже разделяют логику и разметку.

[DETAILED]
Стандартный способ подписки на события в браузере — метод `EventTarget.prototype.addEventListener`:

```js
const btn = document.querySelector('#save-btn');

function handleClick(event) {
  console.log('Нажата кнопка:', event.currentTarget);
}

btn.addEventListener('click', handleClick, {
  capture: false, // false — фаза всплытия (по умолчанию), true — фаза погружения
  once: false,    // true — обработчик автоматически удалится после первого вызова
  passive: false  // true — обещает браузеру не вызывать preventDefault()
});
```

**Способы добавления и их сравнение:**
- **`addEventListener` (рекомендуется):** позволяет вешать несколько независимых обработчиков одного типа на элемент, управлять фазой (`capture`), однократным срабатыванием (`once`), пассивностью (`passive` — критично для производительности `touchstart` и `wheel`) и отменой через `AbortController` (`signal`).
- **DOM-свойство (`btn.onclick = fn`):** перезаписывает предыдущий обработчик, работает только на фазе всплытия и не поддерживает опции вроде `once` или `passive`. Снять можно через `btn.onclick = null`.
- **HTML-атрибут (`<button onclick="doSomething()">`):** смешивает HTML и JS, требует глобальных функций, мешает строгому CSP (Content Security Policy) без `unsafe-inline`.

**Нюансы:**
- В качестве второго аргумента можно передать не только функцию, но и объект с методом `handleEvent(event)` — тогда `this` внутри метода будет указывать на этот объект.
- В обычной функции-обработчике `this` равен `event.currentTarget`, а в стрелочной функции `this` берётся из внешнего лексического окружения.
- Одинаковая комбинация `(type, listener, capture)` не добавляется дважды.

=== js-browser-010 ===
[SHORT]
Обработчик, добавленный через `addEventListener`, удаляется методом `removeEventListener` с передачей ровно той же функции и совпадающей опцией `capture`, либо автоматически при срабатывании `AbortController.abort()` (через опцию `{ signal }`), либо через `{ once: true }`. Для DOM-свойств вроде `onclick` достаточно присвоить `null`.

[DETAILED]
Для корректной отписки и предотвращения утечек памяти важно, чтобы браузер смог сопоставить удаляемый обработчик с ранее зарегистрированным.

**1. Метод `removeEventListener`:**
Необходимо передать ту же ссылку на функцию (анонимную стрелочную функцию удалить так нельзя) и совпадающее значение фазы `capture` (остальные опции вроде `passive` или `once` при удалении не учитываются):
```js
function onResize() {
  console.log(window.innerWidth);
}

window.addEventListener('resize', onResize, { capture: true });
// Для удаления обязательно указать capture: true (или true третьим аргументом)
window.removeEventListener('resize', onResize, { capture: true });
```

**2. Через `AbortController` (современный и удобный способ):**
Позволяет удалить сразу группу обработчиков, включая анонимные функции, одним вызовом `abort()`:
```js
const controller = new AbortController();

window.addEventListener('scroll', () => console.log('scroll'), {
  signal: controller.signal,
  passive: true,
});
btn.addEventListener('click', () => console.log('click'), {
  signal: controller.signal,
});

// Удаляет оба обработчика одновременно:
controller.abort();
```

**3. Одноразовый обработчик `{ once: true }`:**
Браузер сам удалит слушатель сразу после первого срабатывания события.

**4. Для обработчиков через DOM-свойство:**
`element.onclick = null;` — удаляет обработчик, назначенный через `element.onclick = fn`, но не затрагивает слушатели из `addEventListener`.

**Подводный камень:** `fn.bind(obj)` каждый раз создаёт новую функцию, поэтому `addEventListener('click', fn.bind(obj))` и `removeEventListener('click', fn.bind(obj))` не сработают — ссылку на связанную функцию нужно сохранить в переменную или использовать `AbortController`.

=== js-browser-011 ===
[SHORT]
Распространение события (Event propagation) — это механизм прохождения события через дерево DOM в три фазы: погружение (`capturing` — от `window` к цели), фаза цели (`target` — на самом элементе) и всплытие (`bubbling` — от цели обратно к `window`).

[DETAILED]
Когда на вложенном DOM-элементе происходит событие, оно проходит по иерархии предков, а не срабатывает изолированно на одном узле. Спецификация DOM описывает три последовательные фазы (`event.eventPhase`):

1. **Фаза погружения / перехвата (`CAPTURING_PHASE = 1`):** событие спускается сверху вниз: `window` -> `document` -> `<html>` -> `<body>` -> ... -> родитель целевого элемента. На этой фазе срабатывают только обработчики, зарегистрированные с `{ capture: true }` (или `true` третьим аргументом).
2. **Фаза цели (`AT_TARGET = 2`):** событие достигает элемента, на котором оно произошло (`event.target`). На нём срабатывают все обработчики в порядке их регистрации.
3. **Фаза всплытия (`BUBBLING_PHASE = 3`):** если `event.bubbles === true`, событие поднимается обратно вверх к `window`. Срабатывают стандартные обработчики (`capture: false`, значение по умолчанию).

```js
// Сработает на фазе погружения (до дочерних обработчиков)
parent.addEventListener('click', () => console.log('1. Parent capture'), { capture: true });

// Сработает на фазе цели
child.addEventListener('click', () => console.log('2. Child target'));

// Сработает на фазе всплытия (по умолчанию)
parent.addEventListener('click', () => console.log('3. Parent bubble'));
```

**Нюансы:**
- Не все события всплывают (`bubbles: false`). Например, `focus`, `blur`, `mouseenter`, `mouseleave`, `load`, `scroll` на элементах не всплывают. Их всё равно можно отловить у родителя на фазе погружения (`capture: true`).
- Распространение можно прервать в любой момент через `event.stopPropagation()` или `event.stopImmediatePropagation()`.
- Если целевой элемент находится в Shadow DOM, событие при всплытии может проходить сквозь границу shadow root, только если `composed: true` (при этом `event.target` переназначается на host-элемент — механизм retargeting).

=== js-browser-012 ===
[SHORT]
Делегирование событий — это паттерн, при котором один обработчик вешается на общего родителя вместо множества отдельных обработчиков на каждый дочерний элемент. Благодаря всплытию событий родитель определяет реальный источник клика через `event.target` (обычно с помощью `closest()`) и обрабатывает действие.

[DETAILED]
Вместо того чтобы подписываться на десятки или тысячи однотипных элементов (строки таблицы, пункты списка, кнопки в карточках), обработчик вешают на общий контейнер.

```js
const list = document.querySelector('#todo-list');

list.addEventListener('click', (event) => {
  // closest ищет ближайшего предка (или сам target), подходящего под селектор
  const deleteBtn = event.target.closest('[data-action="delete"]');
  if (!deleteBtn || !list.contains(deleteBtn)) return;

  const item = deleteBtn.closest('.todo-item');
  item?.remove();
});
```

**Преимущества:**
- **Меньше расход памяти и быстрее инициализация:** 1 слушатель вместо N слушателей.
- **Поддержка динамических элементов:** новые элементы, добавленные в `list` позже, автоматически работают без повторной навешивания обработчиков.
- **Проще очистка:** при удалении контейнера не нужно отписываться от каждого потомка.

**Нюансы и подводные камни:**
1. **Использование `closest()` обязательно при вложенной разметке:** если внутри `<button>` есть `<span>` или `<svg>`, то при клике `event.target` будет именно вложенный тег, а не кнопка. Простая проверка `event.target.matches('button')` промахнётся, а `event.target.closest('button')` сработает корректно.
2. **Проверка границ контейнера:** `closest()` может подняться выше самого контейнера `list`, поэтому при совпадении селекторов снаружи полезно проверять `list.contains(targetEl)`.
3. **Невсплывающие события:** для событий вроде `focus`/`blur` или `mouseenter`/`mouseleave` обычное делегирование на всплытии не работает — нужно использовать `focusin`/`focusout` либо фазу погружения `{ capture: true }`.
4. Если дочерний элемент вызывает `event.stopPropagation()`, событие не дойдёт до родителя и делегирование не сработает.

=== js-browser-013 ===
[SHORT]
`e.preventDefault()` отменяет стандартное действие браузера для этого события (например, переход по ссылке или отправку формы), но событие продолжает распространяться по DOM. `e.stopPropagation()` останавливает дальнейшее всплытие или погружение события по дереву DOM, но не отменяет стандартное действие браузера.

[DETAILED]
Эти два метода решают совершенно разные задачи и часто путаются новичками, хотя могут применяться как по отдельности, так и вместе.

- **`event.preventDefault()`** подавляет поведение браузера по умолчанию:
  - клик по `<a href="...">` не совершает переход;
  - `submit` на `<form>` не перезагружает страницу;
  - `keydown` не вводит символ в `<input>`;
  - `contextmenu` не открывает контекстное меню браузера.
  При этом обработчики на родителях и других элементах продолжат срабатывать, так как распространение события не остановлено.

- **`event.stopPropagation()`** прекращает движение события по фазам погружения и всплытия к другим DOM-узлам, но:
  - другие обработчики того же типа **на текущем элементе** всё равно выполнятся (в отличие от `stopImmediatePropagation()`);
  - стандартное действие браузера (переход по ссылке, установка чекбокса и т.п.) всё равно произойдёт.

```js
link.addEventListener('click', (e) => {
  e.preventDefault();  // Страница не перейдёт по href
  e.stopPropagation(); // Родительские click-обработчики не узнают о клике
});
```

**Важные нюансы:**
1. Если слушатель зарегистрирован с опцией `{ passive: true }` (например, для `touchstart` или `wheel`), вызов `e.preventDefault()` будет проигнорирован браузером с предупреждением в консоли, потому что пассивный режим гарантирует отсутствие блокировки скролла.
2. Не все события отменяемы: если `e.cancelable === false`, вызов `e.preventDefault()` ничего не сделает.
3. Злоупотребление `e.stopPropagation()` часто ломает глобальные механизмы вроде аналитики, закрытия выпадающих меню по клику вне элемента и делегирования событий.

=== js-browser-014 ===
[SHORT]
`event.target` — это исходный DOM-элемент, на котором непосредственно произошло событие (самый глубокий узел под курсором). `event.currentTarget` — это элемент, к которому привязан текущий выполняемый обработчик события (в обычной функции-слушателе он равен `this`).

[DETAILED]
Различие особенно заметно при всплытии и делегировании событий, когда событие возникает на вложенном узле, а перехватывается на родителе.

```html
<div id="card">
  <button id="btn"><span>Купить</span></button>
</div>
```
```js
const card = document.getElementById('card');

card.addEventListener('click', function (event) {
  // При клике на слово "Купить":
  console.log(event.target);        // <span>Купить</span>
  console.log(event.currentTarget); // <div id="card">...</div>
  console.log(this === event.currentTarget); // true (для обычной функции)
});
```

- **`event.target`** не меняется на всём пути распространения события (исключение — выход события из Shadow DOM, где происходит retargeting на shadow host).
- **`event.currentTarget`** меняется по мере прохождения события от одного обработчика к другому в цепочке DOM-узлов.

**Подводный камень:** свойство `event.currentTarget` имеет актуальное значение **только синхронно во время выполнения обработчика**. После завершения обработки (например, внутри `setTimeout`, после `await` или при выводе самого объекта `console.log(event)` в консоль с последующим раскрытием) браузер сбрасывает `event.currentTarget` в `null`. Если элемент нужен асинхронно, его нужно сохранить в переменную до `await`:

```js
card.addEventListener('click', async (event) => {
  const cardEl = event.currentTarget; // сохраняем сразу
  await fetch('/api/buy');
  console.log(event.currentTarget); // null
  console.log(cardEl);              // <div id="card">...</div>
});
```

=== js-browser-015 ===
[SHORT]
Событие `input` срабатывает мгновенно при каждом изменении значения элемента ввода (нажатие клавиши, вставка, удаление, автозаполнение). Событие `change` в текстовых полях срабатывает только после фиксации изменения (обычно при потере фокуса, если значение изменилось), а в `<select>`, чекбоксах и радиокнопках — сразу при выборе.

[DETAILED]
Оба события служат для отслеживания изменений в элементах форм (`<input>`, `<textarea>`, `<select>`, а также `contenteditable` для `input`), но имеют разную частоту и момент срабатывания.

**Событие `input` (`InputEvent`):**
- Вызывается синхронно при любом изменении `value`: ввод с клавиатуры, вставка из буфера (`Ctrl+V`), вырезание, диктовка, перетаскивание текста, клик по стрелкам в `<input type="number">`, изменение ползунка `<input type="range">` в реальном времени.
- Для `<input type="checkbox">` и `<input type="radio">` срабатывает сразу после переключения состояния.
- Отлично подходит для живого поиска, масок ввода, валидации в реальном времени и счётчика символов.

**Событие `change` (`Event`):**
- В `<input type="text">`, `<textarea>` и других текстовых полях срабатывает только тогда, когда пользователь **завершил ввод и убрал фокус** (blur) или нажал Enter (в некоторых браузерах при отправке/подтверждении), при условии что итоговое значение отличается от значения до начала редактирования.
- В `<select>`, `checkbox`, `radio`, `<input type="file">` и `<input type="date">` срабатывает сразу после выбора нового значения.
- В `<input type="range">` `change` срабатывает только когда пользователь отпустил ползунок, тогда как `input` — непрерывно при перетаскивании.

```js
const search = document.querySelector('#search');

search.addEventListener('input', (e) => {
  console.log('Вводится сейчас:', e.target.value);
});

search.addEventListener('change', (e) => {
  console.log('Ввод зафиксирован:', e.target.value);
});
```

**Нюанс:** программное изменение свойства `element.value = 'abc'` из JavaScript **не вызывает** ни `input`, ни `change` — при необходимости событие нужно диспатчить вручную.

=== js-browser-016 ===
[SHORT]
`DOMContentLoaded` срабатывает, когда браузер полностью разобрал HTML и построил DOM-дерево, не дожидаясь загрузки изображений, стилей и субфреймов. `load` на `window` срабатывает значительно позже — только после полной загрузки самой страницы и всех её внешних ресурсов (картинок, CSS, шрифтов, iframe).

[DETAILED]
Эти два события отражают разные этапы жизненного цикла загрузки страницы.

- **`document` → `DOMContentLoaded`:**
  - HTML полностью распарсен, DOM готов к чтению и манипуляциям.
  - Блокирующие `<script>` (без `async`/`defer`) и скрипты с `defer` уже выполнены, а вот `async`-скрипты и внешние CSS/картинки могут ещё загружаться.
  - **Нюанс со стилями:** если перед обычным `<script>` подключён `<link rel="stylesheet">`, браузер задержит выполнение скрипта до загрузки CSS (чтобы скрипт видел актуальные стили), тем самым откладывая и `DOMContentLoaded`.
  - Событие вешается на `document` (и всплывает на `window`).

- **`window` → `load`:**
  - Срабатывает, когда загружены вообще все ресурсы страницы: стили, изображения, шрифты, `<iframe>`.
  - Полезно, когда нужно узнать реальные размеры картинок (`img.naturalWidth` или габариты после применения стилей).

```js
document.addEventListener('DOMContentLoaded', () => {
  // DOM готов, можно искать элементы и вешать обработчики
  console.log('DOM готов, readyState:', document.readyState); // 'interactive'
});

window.addEventListener('load', () => {
  // Все картинки и стили загружены
  console.log('Страница полностью загружена:', document.readyState); // 'complete'
});
```

**Практический нюанс:** если скрипт загружается динамически или с `async` и выполняется *после* того, как `DOMContentLoaded` уже прошёл, слушатель этого события никогда не вызовется. Поэтому надёжнее проверять `document.readyState`: если он `'loading'`, подписываться на `DOMContentLoaded`, иначе запускать код сразу.

=== js-browser-017 ===
[SHORT]
Метод `.focus()` программно переводит фокус клавиатурного ввода на указанный DOM-элемент (например, поле ввода, кнопку или элемент с `tabindex`). Это позволяет сразу начать ввод текста с клавиатуры, управлять доступностью (a11y) и прокрутить страницу к элементу при необходимости.

[DETAILED]
Метод `HTMLElement.prototype.focus()` (и родственный ему `SVGElement.prototype.focus()`) делает элемент активным (`document.activeElement`), направляя в него события клавиатуры.

**Синтаксис и параметры:**
```js
const input = document.querySelector('#username');
input.focus();

// Современная опция (поддерживается всеми актуальными браузерами):
input.focus({
  preventScroll: true, // Не прокручивать страницу к элементу при фокусировке
  focusVisible: false  // Экспериментальная/частично поддерживаемая опция для :focus-visible
});
```

**Какие элементы могут получить фокус:**
- Интерактивные элементы по умолчанию: `<input>`, `<textarea>`, `<select>`, `<button>`, `<a href="...">`, `<area href="...">`, `<summary>`.
- Любые другие элементы (например, `<div>` или `<h2>`), если им задан атрибут `tabindex` (`tabindex="0"` — участвует в Tab-навигации; `tabindex="-1"` — программный фокус через `.focus()` работает, но Tab элемент пропускает), либо включён `contenteditable`.
- Элементы с атрибутом `disabled` или скрытые (`display: none` / `visibility: hidden`) фокус не получают.

**Где применяется на практике:**
- Автофокус поля ввода при открытии модального окна или переключении шага формы.
- Возврат фокуса на кнопку-триггер после закрытия модального окна (важное требование доступности — WCAG).
- Перевод фокуса на первое невалидное поле при ошибке отправки формы.

**Подводный камень:** в мобильных браузерах (особенно iOS Safari) вызов `.focus()` вне синхронного пользовательского действия (например, после `fetch` или `setTimeout`) может не открыть экранную клавиатуру из-за политики защиты от нежелательных всплывающих интерфейсов.

=== js-browser-018 ===
[SHORT]
**Attribute** — это исходное строковое значение, записанное в HTML-разметке (или через `setAttribute`), доступное через `getAttribute`/`setAttribute`. **Property** — это живое JS-свойство DOM-объекта любого типа (boolean, object, string), с которым работает код и которое отражает текущее состояние элемента.

[DETAILED]
Когда браузер парсит HTML, он создаёт DOM-объект и превращает стандартные HTML-атрибуты в соответствующие свойства (properties) этого объекта. Между ними есть принципиальные различия:

| Критерий | HTML Attribute | DOM Property |
| :--- | :--- | :--- |
| Тип данных | Всегда строка (`string`) | Любой тип (`boolean`, `number`, `object`, `string`, функция) |
| Регистр имени | Регистронезависимый (`ID` === `id`) | Регистрозависимый (`className`, `tabIndex`) |
| Источник | HTML-разметка / `attributes` | JS-объект DOM-узла |

**Синхронизация (главный источник ошибок):**
1. Стандартные атрибуты (например, `id`) синхронизируются в обе стороны: поменяли `el.id = 'a'` -> обновился атрибут `id`, и наоборот.
2. **Value у `<input>`:** синхронизация односторонняя! Атрибут `value` задаёт лишь **начальное** значение (`defaultValue`). Когда пользователь вводит текст в поле, меняется только property `input.value`, а `input.getAttribute('value')` остаётся прежним.
3. **Boolean-атрибуты (`checked`, `disabled`, `readonly`):** наличие атрибута в HTML (`<input disabled>`) делает свойство `input.disabled === true`, даже если написать `disabled="false"`. А при клике пользователем на чекбокс меняется property `checkbox.checked`, но не атрибут `checked`.
4. **Нестандартные атрибуты** не превращаются в properties (для них используют `getAttribute` или `data-*` с `.dataset`).

```js
// <input type="text" value="start">
const input = document.querySelector('input');
input.value = 'new';

console.log(input.value);                // 'new' (property)
console.log(input.getAttribute('value')); // 'start' (attribute)
console.log(input.defaultValue);         // 'start' (связано с атрибутом)
```

=== js-browser-019 ===
[SHORT]
Метод `.addEventListener()` принимает от **2 до 3 аргументов**: обязательные `type` (имя события) и `listener` (функция или объект с `handleEvent`), а также необязательный третий параметр `options` (объект настроек `{ capture, once, passive, signal }`) или устаревший boolean-флаг `useCapture`.

[DETAILED]
Полная сигнатура метода из спецификации DOM:
```ts
target.addEventListener(type, listener);
target.addEventListener(type, listener, options);
target.addEventListener(type, listener, useCapture);
```

Разбор всех трёх аргументов:
1. **`type` (string, обязательный):** регистрочувствительное имя события (например, `'click'`, `'keydown'`, `'custom:ready'`).
2. **`listener` (Function | EventListenerObject | null, обязательный):**
   - обычно callback-функция `(event) => { ... }`;
   - либо объект с методом `handleEvent(event)`;
   - значение `null` допускается спецификацией (метод ничего не сделает).
3. **`options` или `useCapture` (необязательный):**
   - **Объект `options`** (современный стандарт):
     - `capture` (`boolean`, по умолчанию `false`) — слушать на фазе погружения вместо всплытия.
     - `once` (`boolean`, по умолчанию `false`) — автоматически удалить слушатель после первого вызова.
     - `passive` (`boolean`, по умолчанию `false`, но `true` по умолчанию для `touchstart`/`touchmove`/`wheel` на `window`/`document`/`body` в современных браузерах) — гарантирует, что обработчик не вызовет `preventDefault()`, позволяя браузеру плавно скроллить без ожидания JS.
     - `signal` (`AbortSignal`) — отпишет слушатель при вызове `abort()` у соответствующего `AbortController`.
   - **Флаг `useCapture` (`boolean`):** исторический вариант, эквивалентен `{ capture: Boolean(useCapture) }`.

```js
const controller = new AbortController();

element.addEventListener('touchstart', onTouch, {
  capture: false,
  once: false,
  passive: true,
  signal: controller.signal,
});
```

**Нюанс:** если одновременно передать `once: true` и `signal`, обработчик удалится при первом из наступивших событий — либо после срабатывания, либо после `controller.abort()`.

=== js-browser-020 ===
[SHORT]
`e.stopPropagation()` останавливает движение события к другим элементам DOM (всплытие или погружение), но все остальные обработчики на **этом же** элементе всё равно сработают. `e.stopImmediatePropagation()` делает то же самое, но дополнительно блокирует выполнение всех последующих обработчиков, навешанных на этот же текущий элемент.

[DETAILED]
Оба метода прерывают цепочку обработки события, но различаются поведением в пределах элемента, на котором вызваны (`event.currentTarget`).

```js
const btn = document.querySelector('#btn');

btn.addEventListener('click', (e) => {
  console.log('Обработчик 1 на кнопке');
  e.stopPropagation();
  // Если заменить на e.stopImmediatePropagation(),
  // "Обработчик 2 на кнопке" НЕ выполнится!
});

btn.addEventListener('click', () => {
  console.log('Обработчик 2 на кнопке');
});

document.body.addEventListener('click', () => {
  console.log('Обработчик на body (не сработает в обоих случаях)');
});
```

**Сравнение при клике на `#btn`:**
- При `e.stopPropagation()`: в консоль выведется `Обработчик 1 на кнопке` и `Обработчик 2 на кнопке`. До `body` событие не дойдёт.
- При `e.stopImmediatePropagation()`: в консоль выведется **только** `Обработчик 1 на кнопке`. Ни второй обработчик на кнопке, ни обработчик на `body` не запустятся.

**Когда это важно:**
- `stopImmediatePropagation()` полезен, когда на одном и том же элементе (например, `window` или `document`) сторонний скрипт и ваш код повесили обработчики одного события, и при выполнении определённого условия (например, обработка горячей клавиши или перехват ошибки) остальные слушатели не должны запускаться.
- **Нюанс:** порядок вызова слушателей на одном элементе в одной фазе строго равен порядку их регистрации через `addEventListener`. Соответственно, `stopImmediatePropagation()` отменяет только те слушатели, которые были добавлены *после* текущего (и на той же фазе). Ни один из этих методов не отменяет стандартное действие браузера (`preventDefault()`).

=== js-browser-021 ===
[SHORT]
Проверить, был ли вызван `event.preventDefault()` для данного события, можно через булево свойство `event.defaultPrevented`. Оно становится `true` сразу после вызова `preventDefault()` (при условии, что `event.cancelable === true`).

[DETAILED]
Свойство `event.defaultPrevented` (только для чтения) возвращает `true`, если хотя бы один из обработчиков, уже сработавших на пути события, отменил действие браузера по умолчанию через `event.preventDefault()`.

```js
// Внутренний обработчик на кнопке или ссылке
link.addEventListener('click', (event) => {
  if (isBlocked) {
    event.preventDefault();
  }
});

// Родительский обработчик (срабатывает позже на фазе всплытия)
container.addEventListener('click', (event) => {
  if (event.defaultPrevented) {
    console.log('Действие уже отменено дочерним обработчиком, выходим.');
    return;
  }
  navigateTo(event.target.href);
});
```

**Ключевые моменты и нюансы:**
1. **Зависимость от `cancelable`:** если событие не является отменяемым (`event.cancelable === false`), вызов `event.preventDefault()` ничего не изменит, и `event.defaultPrevented` останется `false`. Это же относится к пользовательским событиям: при создании через `new CustomEvent('my-event')` по умолчанию `cancelable: false`, поэтому для поддержки отмены нужно явно передать `{ cancelable: true }`.
2. **Пассивные слушатели:** внутри обработчика с `{ passive: true }` вызов `preventDefault()` игнорируется и не меняет `defaultPrevented` на `true`.
3. **Использование с `dispatchEvent`:** метод `element.dispatchEvent(customEvent)` синхронно возвращает `false`, если кто-то из слушателей вызвал `preventDefault()`, и `true` в противном случае (что по сути обратно значению `customEvent.defaultPrevented`).
4. Свойство `event.returnValue` — устаревший аналог (`false` вместо `true`), в современном коде использовать не стоит.

=== js-browser-022 ===
[SHORT]
Пользовательские события создают с помощью конструкторов `new Event(type, options)` (без данных) или `new CustomEvent(type, { detail, bubbles, cancelable, composed })` (с произвольными данными в поле `detail`). Отправляют событие на целевой элемент методом `element.dispatchEvent(event)`.

[DETAILED]
В современном JavaScript не используется устаревший подход `document.createEvent` / `initCustomEvent` — вместо него применяют стандартный конструктор `CustomEvent` (или `Event`).

```js
const modal = document.querySelector('#modal');

// 1. Подписка на пользовательское событие
modal.addEventListener('modal:close', (event) => {
  console.log('Причина закрытия:', event.detail.reason);
});

// 2. Создание и отправка события
const closeEvent = new CustomEvent('modal:close', {
  detail: { reason: 'backdrop-click', timestamp: Date.now() },
  bubbles: true,    // по умолчанию false! Нужен true для всплытия
  cancelable: true, // по умолчанию false! Нужен true для preventDefault()
  composed: false   // по умолчанию false; true позволяет выйти из Shadow DOM
});

const notCancelled = modal.dispatchEvent(closeEvent);
if (!notCancelled) {
  console.log('Закрытие отменено одним из обработчиков через preventDefault()');
}
```

**Важные нюансы:**
- **Синхронное выполнение:** в отличие от многих нативных асинхронных событий взаимодействия, `dispatchEvent()` вызывает все подходящие обработчики **строго синхронно** прямо внутри текущего стека вызовов.
- **Флаги по умолчанию:** `bubbles`, `cancelable` и `composed` по умолчанию равны `false`. Если вы хотите, чтобы родительские компоненты или `document` могли поймать событие (например, при делегировании), обязательно указывайте `bubbles: true`.
- **Поле `detail`:** свойство `event.detail` доступно только для чтения (сам вложенный объект мутировать можно, а перезаписать `event.detail` — нет). Для событий без полезной нагрузки достаточно `new Event('app:ready', { bubbles: true })`.
- **Именование:** хорошим тоном считается использование префиксов через двоеточие (`cart:updated`, `user:logout`), чтобы избежать случайных коллизий со стандартными браузерными событиями.

=== js-browser-023 ===
[SHORT]
**BOM (Browser Object Model)** — это набор объектов и API, которые браузер предоставляет JavaScript для взаимодействия со средой браузера за пределами самого HTML-документа: окном, URL-адресом, историей переходов, экраном, информацией о браузере и диалоговыми окнами. Корневым объектом BOM является `window`.

[DETAILED]
Если **DOM (Document Object Model)** отвечает за содержимое и структуру веб-страницы (`document`), то **BOM** отвечает за окружение, в котором эта страница работает. Примечательно, что BOM исторически не имел единого стандарта, но сегодня его части стандартизированы в спецификации HTML Living Standard и отдельных W3C/WHATWG-спецификациях.

**Основные объекты и интерфейсы BOM:**
- **`window`** — глобальный объект браузера и точка входа ко всему BOM (а также ссылка на `document`). Управляет размерами окна, таймерами (`setTimeout`, `requestAnimationFrame`), открытием/закрытием вкладок (`open`, `close`), сообщениями (`postMessage`).
- **`location`** (`window.location`) — работа с текущим URL: чтение `href`, `pathname`, `search`, `hash`, перенаправление через `assign()`, `replace()`, перезагрузка `reload()`.
- **`history`** (`window.history`) — управление историей текущей вкладки: `back()`, `forward()`, `go()`, а также `pushState()` / `replaceState()` (основа клиентского роутинга в SPA).
- **`navigator`** (`window.navigator`) — сведения о браузере, ОС, сети, языке и доступ к Web API (геолокация, буфер обмена, Service Workers, онлайн-статус).
- **`screen`** (`window.screen`) — параметры экрана пользователя (`width`, `height`, `availWidth`, `colorDepth`, `orientation`).
- **Системные диалоги:** `alert()`, `confirm()`, `prompt()` (блокирующие UI-методы, редко применяются в современном продакшене).

**Нюансы:**
- Поскольку `window` — глобальный объект, к свойствам BOM можно обращаться без префикса (`location.href` вместо `window.location.href`), однако в строгих проверках или внутри функций с одноимёнными локальными переменными лучше писать `window.location`.
- Внутри Web Workers объекта `window` нет (там глобальный объект — `self`), но доступна урезанная часть окружения вроде `self.navigator` и `self.location`.

=== js-browser-024 ===
[SHORT]
Свойство `window.navigator` возвращает объект `Navigator`, который содержит информацию о браузере, операционной системе и возможностях клиентского устройства, а также служит точкой входа ко многим браузерным API (буфер обмена, геолокация, медиаустройства, Service Worker, Bluetooth и др.).

[DETAILED]
`window.navigator` позволяет приложению адаптироваться под окружение пользователя и проверять поддержку функций браузера.

**Информационные свойства (чтение контекста):**
- `navigator.language` / `navigator.languages` — предпочитаемый язык интерфейса пользователя (например, `'ru-RU'`, `['ru-RU', 'en-US']`).
- `navigator.onLine` — базовый индикатор сетевого подключения (`true`/`false`, вместе с событиями `online`/`offline`).
- `navigator.userAgent` и современная замена `navigator.userAgentData` — строка/структура с данными о браузере и платформе.
- `navigator.hardwareConcurrency` — примерное число логических ядер CPU (полезно для расчёта числа Web Workers).
- `navigator.cookieEnabled` — включены ли cookies.
- `navigator.maxTouchPoints` — максимальное количество одновременных касаний (помогает определить наличие сенсорного экрана).

**Доступ к Web API (требуют HTTPS и часто разрешения пользователя):**
- `navigator.clipboard` — асинхронное чтение и запись в буфер обмена (`writeText`, `readText`).
- `navigator.geolocation` — получение координат пользователя.
- `navigator.mediaDevices` — доступ к камере и микрофону (`getUserMedia`).
- `navigator.serviceWorker` — регистрация и управление Service Worker (PWA, офлайн-кеш).
- `navigator.sendBeacon(url, data)` — надёжная фоновая отправка аналитики при закрытии вкладки.
- `navigator.permissions` — проверка статуса разрешений (`query({ name: 'notifications' })`).

**Подводные камни:**
1. Для адаптации интерфейса нельзя полагаться только на парсинг `navigator.userAgent` (его легко подделать, и браузеры постепенно замораживают/урезают UA-строку в рамках User-Agent Reduction) — нужно использовать **feature detection** (проверку наличия самого API).
2. `navigator.onLine === true` лишь означает подключение к локальной сети или виртуальному адаптеру, но не гарантирует реальный доступ в интернет.

=== js-browser-025 ===
[SHORT]
Из соображений безопасности скрипт может вызвать `window.close()` только для окна или вкладки, которые **были открыты этим же скриптом** через `window.open()` (или внутри контекста, удовлетворяющего строгим условиям браузера). Попытка закрыть обычную вкладку, открытую пользователем вручную, будет проигнорирована с предупреждением в консоли.

[DETAILED]
Ограничения на `window.close()` введены браузерами для защиты пользователей от вредоносных сайтов, которые могли бы закрывать чужие вкладки или само окно браузера с историей.

**Основные правила и ограничения:**
1. **Правило происхождения окна (`script-closable`):** метод срабатывает без ограничений, если окно было создано с помощью `const win = window.open(...)`. Тогда можно закрыть его как снаружи (`win.close()`), так и изнутри самого открытого окна (`window.close()`).
2. **Политика одного источника (Same-Origin Policy):** если в дочернее окно, открытое через `window.open()`, загружена страница с другого домена или ссылка открылась с `rel="noopener"` (когда `window.opener === null`), родительская страница может потерять доступ к управлению, хотя сама дочерняя вкладка при определенных условиях может закрыть себя (зависит от движка браузера, если у неё нет истории навигации).
3. **Обычные вкладки:** если пользователь сам ввёл URL, перешёл из закладки или открыл ссылку в новой вкладке вручную, `window.close()` вернёт `undefined` и ничего не закроет (в DevTools появится сообщение вроде `Scripts may close only the windows that were opened by them`).
4. **История навигации:** в ряде браузеров, даже если окно открыто скриптом, после переходов пользователя по ссылкам внутри этого окна (когда `history.length > 1`) закрытие может блокироваться.
5. **Окна-попапы и PWA:** в установленных PWA-приложениях или расширениях браузера (через API расширений) правила закрытия мягче.

```js
// Работает:
const popup = window.open('/auth-callback.html', 'auth', 'width=500,height=600');
// Позже из родителя или внутри popup:
popup?.close();
```

=== js-browser-026 ===
[SHORT]
Для работы с CSS медиа-выражениями (media queries) в JavaScript используется метод `window.matchMedia(query)`. Он возвращает объект `MediaQueryList` со свойством `matches` (текущее совпадение `true`/`false`) и позволяет подписаться на событие `change` для реакции на изменение ширины экрана, темы оформления или предпочтений анимации.

[DETAILED]
`window.matchMedia()` избавляет от необходимости слушать частые события `resize` и вручную сравнивать `window.innerWidth`, позволяя использовать те же выражения, что и в CSS.

```js
const darkThemeMq = window.matchMedia('(prefers-color-scheme: dark)');
const mobileMq = window.matchMedia('(max-width: 768px)');

// 1. Проверка текущего состояния
console.log('Тёмная тема:', darkThemeMq.matches);
console.log('Мобильный экран:', mobileMq.matches);

// 2. Подписка на изменения (срабатывает только при смене true <-> false)
function handleMobileChange(event) {
  if (event.matches) {
    console.log('Переключились на мобильный вид');
  } else {
    console.log('Переключились на десктопный вид');
  }
}

mobileMq.addEventListener('change', handleMobileChange);
```

**Типичные сценарии использования:**
- Адаптивная логика в JS (например, переключение карусели или разное количество колонок, когда одного CSS недостаточно).
- Отслеживание системной темы (`prefers-color-scheme: dark`).
- Уважение настроек доступности: `prefers-reduced-motion: reduce` (чтобы отключать тяжёлые JS-анимации, GSAP и т.д.).
- Проверка типа устройства ввода: `(pointer: coarse)` для тач-устройств или `(hover: hover)` для устройств с наведением.

**Нюансы:**
- Событие `change` срабатывает только в момент пересечения порога медиа-запроса (когда `matches` меняется с `true` на `false` или наоборот), что намного производительнее, чем обработчик на `window.resize`.
- Устаревший метод `mql.addListener(fn)` / `mql.removeListener(fn)` сейчас признан deprecated; нужно использовать стандартный `addEventListener('change', fn)` / `removeEventListener('change', fn)` (или `AbortController`).

=== js-browser-027 ===
[SHORT]
`URLSearchParams` — это встроенный интерфейс для удобного чтения, создания, изменения и сериализации query-параметров URL (строки после `?`). Он автоматически кодирует и декодирует спецсимволы, поддерживает повторяющиеся ключи и реализует протокол итерации (`for...of`).

[DETAILED]
`URLSearchParams` избавляет от ручного разбора строки `window.location.search` через `split('&')` и ручного вызова `encodeURIComponent` / `decodeURIComponent`.

**Создание и основные методы:**
```js
// Из строки запроса (ведущий '?' автоматически отбрасывается) или из объекта URL
const params = new URLSearchParams(window.location.search);
// Или из объекта: new URLSearchParams({ page: '2', sort: 'asc' })

params.get('page');         // '2' или null, если параметра нет
params.getAll('tag');       // ['js', 'dom'] — для повторяющихся ключей ?tag=js&tag=dom
params.has('sort');         // true (можно передать 2-й аргумент для проверки значения)

params.set('page', '3');    // Устанавливает значение (перезаписывает дубликаты)
params.append('tag', 'css'); // Добавляет новый параметр, не удаляя существующие с тем же ключом
params.delete('sort');      // Удаляет все параметры с ключом 'sort'
params.sort();              // Сортирует параметры по ключам (UTF-16 code units)

console.log(params.toString()); // 'page=3&tag=js&tag=dom&tag=css'
```

**Итерация и связка с `URL`:**
`URLSearchParams` является итерируемым (`entries()`, `keys()`, `values()`, `forEach()`), поэтому его легко преобразовать в объект: `Object.fromEntries(params)` (правда, повторяющиеся ключи при этом перезапишутся последним значением).

У объекта `new URL('https://example.com?a=1')` свойство `url.searchParams` уже является экземпляром `URLSearchParams`, и его изменение сразу обновляет `url.search` и `url.href`.

**Нюансы:**
- `URLSearchParams` кодирует пробелы как `+` (по стандарту `application/x-www-form-urlencoded`), а не `%20`.
- Все значения преобразуются к строкам (`set('flag', true)` сохранит `'true'`).
- Изменение `new URLSearchParams(location.search)` само по себе не меняет URL в адресной строке — чтобы обновить URL без перезагрузки, нужно вызвать `history.replaceState(null, '', '?' + params.toString())`.

=== js-browser-028 ===
[SHORT]
Свойство `document.forms` возвращает живую коллекцию `HTMLCollection` всех элементов `<form>` на странице. К формам в ней можно обращаться как по числовому индексу, так и по значению атрибута `name` или `id`.

[DETAILED]
`document.forms` — это встроенный ярлык для быстрого доступа к формам документа, избавляющий от необходимости писать `document.querySelectorAll('form')`.

```html
<form name="loginForm" id="login">
  <input name="email" type="email" />
  <button type="submit">Войти</button>
</form>
```
```js
// Доступ к форме разными способами:
const byIndex = document.forms[0];
const byName = document.forms.loginForm; // или document.forms['loginForm']
const byMethod = document.forms.namedItem('login');

// Через свойство .elements внутри самой формы доступны все её контролы:
const emailInput = byName.elements.email;
console.log(emailInput.value);
```

**Ключевые особенности и нюансы:**
1. **Живая коллекция (`HTMLCollection`):** если динамически добавить или удалить `<form>` в DOM, `document.forms` обновится автоматически (в отличие от статического `NodeList`, возвращаемого `querySelectorAll`).
2. **У коллекции нет методов массива:** у `HTMLCollection` есть только `.length`, `.item(index)` и `.namedItem(name)`. Чтобы использовать `.map()` или `.filter()`, коллекцию нужно преобразовать в массив через `Array.from(document.forms)` или `[...document.forms]`.
3. **Вложенная навигация `form.elements`:** у каждого элемента `<form>` есть аналогичное свойство `.elements` (`HTMLFormControlsCollection`), которое собирает все поля ввода, кнопки, `<select>`, `<textarea>` и `<fieldset>` этой формы (включая элементы снаружи `<form>`, привязанные через атрибут `form="login"`).
4. Использование глобальных имён вроде `document.loginForm` в современном коде не рекомендуется из-за риска конфликтов с именами стандартных свойств `document` — `document.forms.loginForm` или явный `querySelector` безопаснее и нагляднее.

=== js-browser-029 ===
[SHORT]
Свойство `.dataset` (`DOMStringMap`) предоставляет удобный доступ для чтения, изменения и удаления пользовательских HTML-атрибутов, начинающихся с префикса `data-`. Имена атрибутов в формате `kebab-case` автоматически преобразуются в `camelCase` свойства объекта `dataset`.

[DETAILED]
Атрибуты `data-*` позволяют хранить произвольные пользовательские данные прямо в HTML-разметке, не ломая валидность HTML и не смешивая данные с CSS-классами. Свойство `HTMLElement.prototype.dataset` (а также `SVGElement` и `MathMLElement`) выступает интерфейсом к этим атрибутам.

```html
<button id="buy" data-product-id="42" data-currency-code="RUB">Купить</button>
```
```js
const btn = document.getElementById('buy');

// Чтение (префикс data- отбрасывается, дефисы -> camelCase)
console.log(btn.dataset.productId);    // '42'
console.log(btn.dataset.currencyCode); // 'RUB'

// Запись (создаст или обновит атрибут data-in-stock="true")
btn.dataset.inStock = 'true';

// Удаление (удалит атрибут data-currency-code из DOM)
delete btn.dataset.currencyCode;
```

**Правила преобразования имён:**
- Любой дефис перед строчной буквой `a–z` удаляется, а буква становится заглавной (`data-user-first-name` <-> `dataset.userFirstName`).
- При записи в `dataset` заглавная буква превращается обратно в `-` + строчная буква.

**Нюансы и подводные камни:**
1. **Все значения — строки:** даже если записать число или булево (`btn.dataset.count = 5`), при чтении вернётся строка `'5'`. Значение `null` превратится в строку `'null'`, а `undefined` — в `'undefined'` (для удаления нужно использовать именно `delete`).
2. **Производительность:** обращение к `dataset` чуть медленнее прямого `getAttribute('data-...')`, но разница заметна только в горячих циклах на тысячи итераций.
3. **Не храните большие или секретные данные:** `dataset` виден в DOM-инспекторе, доступен любому скрипту на странице и при сериализации большого JSON в `data-*` раздувает HTML.

=== js-browser-030 ===
[SHORT]
Метод `element.scrollIntoView()` прокручивает родительский прокручиваемый контейнер (или всё окно) так, чтобы указанный DOM-элемент стал виден в области просмотра. Можно передать булев флаг для выравнивания по верху/низу или объект настроек с плавной прокруткой (`behavior: 'smooth'`) и точным позиционированием (`block`, `inline`).

[DETAILED]
Метод `Element.prototype.scrollIntoView()` используется для навигации к якорям, показа элементов с ошибками валидации, подсвечивания выбранного пункта в длинном списке и реализации кастомного скролла.

**Варианты вызова:**
```js
const target = document.querySelector('#error-banner');

// 1. Базовый вызов (эквивалентно { block: 'start', inline: 'nearest' })
target.scrollIntoView();

// 2. Булев аргумент:
// true — верх элемента у верхнего края области просмотра
// false — низ элемента у нижнего края области просмотра
target.scrollIntoView(false);

// 3. Объект конфигурации (современный и гибкий способ):
target.scrollIntoView({
  behavior: 'smooth', // 'auto' (по умолчанию, зависит от CSS scroll-behavior), 'instant', 'smooth'
  block: 'center',    // вертикальное выравнивание: 'start', 'center', 'end', 'nearest'
  inline: 'nearest'   // горизонтальное выравнивание: 'start', 'center', 'end', 'nearest'
});
```

**Практические нюансы и подводные камни:**
1. **Фиксированные шапки (`position: fixed` / `sticky`):** `scrollIntoView` с `block: 'start'` прижимает элемент к самому верху контейнера, из-за чего он может оказаться перекрыт фиксированным хедером. Решается добавлением CSS-свойства **`scroll-margin-top`** целевому элементу (например, `scroll-margin-top: 80px;`) — браузер учтёт этот отступ автоматически.
2. **Вложенный скролл:** метод прокручивает **все** вложенные прокручиваемые предки вплоть до `window`, если элемент скрыт за пределами каждого из них.
3. **Асинхронность плавного скролла:** `scrollIntoView({ behavior: 'smooth' })` не возвращает Promise и не сообщает о моменте завершения анимации (для отслеживания конца скролла можно слушать событие `scrollend` на контейнере).
4. Если у пользователя включена настройка ОС `prefers-reduced-motion: reduce`, принудительный `behavior: 'smooth'` стоит отключать (ставить `'auto'` или `'instant'`), чтобы не вызывать дискомфорт.
