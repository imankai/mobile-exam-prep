# Теория: Kotlin и Android-разработка

## Как пользоваться

Здесь собрана только теория курса Android Development: 12 лекций (1–11, включая 4.1 и 4.2), лабы HW1–HW2, HW4, HW5 и командный проект Watchlist. Вопросов и ответов здесь нет: они лежат в отдельном документе «Подготовка к экзамену» и на сайте-тренажёре.

Разделы идут в порядке курса. Каждый следующий опирается на предыдущие: Kotlin → Compose → состояние → архитектура → сеть и данные → фоновая работа. Там, где тема разбиралась в лабе, это указано в заголовке подраздела. Ошибки, которые были на слайдах, здесь уже исправлены.

Сквозная идея курса: **UI — это функция от состояния**. Данные идут из источника (сеть, база) через Repository и ViewModel к экрану, а действия пользователя идут обратно вверх.

## 1. Язык Kotlin (лекции 1–3, HW1–HW2)

Kotlin — статически типизированный язык от JetBrains, официальный язык Android. Тип каждой переменной известен на этапе компиляции, `null` по умолчанию запрещён, почти всё (`if`, `when`, `try`) является выражением и возвращает значение. Код компилируется в байт-код JVM и полностью совместим с Java.

### 1.1 Программа, вывод, строки

- `fun main()` — точка входа: выполнение начинается с неё. Можно объявить `fun main(args: Array<String>)`, тогда аргументы командной строки доступны в `args`.
- `println(x)` печатает и переводит строку, `print(x)` — без перевода строки.
- Точка с запятой в конце строки не нужна.
- **Строковые шаблоны:** `"Hello, $name"` подставляет переменную, `"Sum: ${a + b}"` — выражение. Чтобы напечатать сам знак доллара, его экранируют: `"\$15"`. Запись `"\$${price}"` выведет `$15`.
- Внутри кавычек `+` — обычный символ: `"$a + $b"` даёт текст `20 + 30`, а не сумму.
- `+` для строк склеивает их: `"20" + "30"` равно `"2030"`. Для сложения чисел строки сначала переводят: `"20".toInt()`.

### 1.2 Переменные и типы

- `val` — переменную можно присвоить только один раз (read-only). `var` — можно переприсваивать. По умолчанию пишут `val`, а `var` — только если значение действительно меняется.
- Тип выводится компилятором (type inference): `val count = 5` — это `Int`. Его можно указать явно: `var width: Int = 12`. После объявления тип переменной не меняется: в `Int`-переменную нельзя положить строку.
- `val` запрещает заменить ссылку, но не содержимое объекта: в `val list = mutableListOf(1)` можно сделать `list.add(2)`.
- Основные типы: `Int`, `Long`, `Double`, `Float`, `Boolean`, `Char`, `String`. `Unit` — тип «ничего полезного не возвращаю», аналог `void`.
- Целочисленное деление отбрасывает дробную часть: `9 / 5` равно `1`, а `9.0 / 5.0` равно `1.8`. Поэтому в формулах (например, перевод температуры в HW2) все числа делают `Double`.
- Преобразования: `toInt()`, `toDouble()`, `toString()`. `toDouble()` на строке «abc» бросает исключение, а `toDoubleOrNull()` возвращает `null`.
- Именование (HW1, задача Pedometer): функции и переменные пишут в `camelCase` (`stepsToCalories`, `numberOfSteps`), классы — в `PascalCase`. Переименование без изменения логики называется рефакторингом.

### 1.3 Операторы и диапазоны

- Арифметика `+ - * / %`, сравнение `== != < > <= >=`, логика `&& || !`.
- `==` сравнивает значения (вызывает `equals`), `===` — ссылки на один и тот же объект.
- Диапазоны: `1..10` включает оба конца, `1 until 10` — без 10, `10 downTo 1` — обратный, `step 2` — шаг. `x in 13..60` проверяет попадание в диапазон.

### 1.4 Условия

`if` в Kotlin — выражение, его результат можно присвоить:

```kotlin
val light = if (isScreenLightOn) "on" else "off"
```

`when` заменяет длинные цепочки `if-else if` и `switch` из Java. Ветки проверяются сверху вниз, выполняется **первая** подходящая. Если `when` используется как выражение, нужна ветка `else` (или все варианты `enum`/`sealed` должны быть перечислены).

```kotlin
fun ticketPrice(age: Int, isMonday: Boolean): Int = when {
    age < 0 || age > 100 -> -1
    age <= 12 -> 15
    age in 13..60 -> if (isMonday) 25 else 30
    else -> 20
}

when (results) {
    0 -> println("No results")
    in 1..39 -> println("Got results!")
    else -> println("That's a lot!")
}
```

`when` без аргумента проверяет произвольные условия, `when (x)` — значения `x`. Ещё есть проверка типа: `is String ->`.

### 1.5 Циклы

```kotlin
for (pet in pets) println(pet)
for ((index, pet) in pets.withIndex()) println("$index: $pet")
for (i in 5 downTo 1) print(i)     // 54321
for (i in 3..6 step 2) print(i)    // 35
repeat(2) { print("Hello!") }

var n = 50
while (n < 50) n++          // тело не выполнится ни разу, n = 50
do { n-- } while (n > 100)   // тело выполнится один раз, n = 49
```

`while` проверяет условие **до** тела, `do-while` — **после**, поэтому тело `do-while` выполняется хотя бы один раз. `break` выходит из цикла, `continue` переходит к следующей итерации. Циклы, в отличие от `if`, значения не возвращают.

### 1.6 Функции

```kotlin
fun add(a: Int, b: Int): Int {
    return a + b
}
fun double(x: Int) = x * 2          // тело-выражение, тип выводится
fun log(msg: String) { println(msg) } // возвращает Unit
```

- Если тело функции в фигурных скобках и тип возврата не `Unit`, нужен `return`. Запись `fun double(x: Int): Int { x * 2 }` не скомпилируется.
- Функция без `return` возвращает `Unit`. `println(log("Hi"))` напечатает `Hi`, а затем `kotlin.Unit`.
- **Параметры по умолчанию:** `fun alert(os: String = "Unknown OS", email: String)`. Если параметр со значением по умолчанию стоит первым, остальные передают по имени: `alert(email = "a@b.com")`. Вызов `alert("a@b.com")` не скомпилируется: строка попадёт в `os`, а `email` останется без значения.
- **Именованные аргументы** можно передавать в любом порядке: `alert(email = x, os = "Linux")`.
- **Принцип DRY** (HW1, погода в городах): повторяющийся код выносят в функцию с параметрами и вызывают её несколько раз.
- Функция, которая возвращает результат сравнения, может вернуть его сразу: `return today > yesterday` — `if/else` не нужен.

### 1.7 Null safety

По умолчанию тип не может быть `null`. Знак `?` после типа делает его nullable: `String?`, `Int?`, `Person?`.

| Запись | Название | Что делает |
| --- | --- | --- |
| `String?` | nullable-тип | значение может быть `null` |
| `a?.length` | safe call | вызывает, только если `a` не `null`; иначе всё выражение равно `null` |
| `a ?: 0` | Elvis-оператор | если слева `null`, берёт значение справа |
| `a!!` | not-null assertion | «уверен, что не `null`»; при `null` бросает `NullPointerException` |

```kotlin
fun auctionPrice(bid: Bid?, minimumPrice: Int): Int =
    bid?.amount ?: minimumPrice      // HW2: ставки нет — берём минимальную цену
```

- **Smart cast:** после проверки `if (referrer != null)` компилятор разрешает писать `referrer.name` без `?.`.
- Без проверки и без `?.` обращение к свойству nullable-переменной не компилируется.
- `null` внутри строкового шаблона печатается как текст `null`: `"Likes to ${hobby}"` даст `Likes to null`.
- `!!` лучше избегать: он превращает ошибку компиляции в падение во время работы.

### 1.8 Классы и объекты

```kotlin
class Song(
    val title: String,
    val artist: String,
    val playCount: Int
) {
    val isPopular: Boolean
        get() = playCount >= 1000          // вычисляемое свойство

    fun printDescription() {
        println("$title, performed by $artist")
    }
}

val song = Song("Shape of You", "Ed Sheeran", 3_200_000)  // без new
```

- Объект создаётся без ключевого слова `new`.
- `class B(x: Int)` — `x` только параметр конструктора. `class C(val y: Int)` — `y` сразу становится свойством объекта.
- **Первичный конструктор** — в заголовке класса. Блоки `init { }` выполняются по порядку и образуют его тело.
- **Вторичный конструктор** `constructor(...) : this(...)` обязан вызвать первичный. Блоки `init` выполняются раньше тела вторичного конструктора.
- **Свойства с getter и setter.** Свой `get()` можно задать любому свойству, `set(value)` — только `var`. Внутри них `field` — само хранимое значение. Свойство с одним `get()` без хранимого значения пересчитывается при каждом обращении, присвоить ему ничего нельзя.
- Класс может ссылаться на свой тип: `class Person(..., val referrer: Person?)` (HW2).
- **Методы** — функции внутри класса; они видят свойства своего объекта.

### 1.9 Наследование, abstract, interface, видимость

В Kotlin классы и их методы по умолчанию закрыты (`final`). Чтобы унаследоваться, класс помечают `open`, а метод, который можно переопределить, тоже `open`. В наследнике пишут `override`.

```kotlin
open class Phone(var isScreenLightOn: Boolean = false) {
    open fun switchOn() { isScreenLightOn = true }
    fun switchOff() { isScreenLightOn = false }   // не open: переопределить нельзя
}

class FoldablePhone(var isFolded: Boolean = false) : Phone() {
    override fun switchOn() {
        if (!isFolded) isScreenLightOn = true
    }
    fun foldPhone() { isFolded = true; isScreenLightOn = false }
    fun unfoldPhone() { isFolded = false }
}
```

- После двоеточия указывают родителя с вызовом его конструктора: `: Phone()`.
- `super.switchOn()` вызывает реализацию родителя.
- Родительский класс может быть только один, интерфейсов — сколько угодно.

|  | `open class` | `abstract class` | `interface` |
| --- | --- | --- | --- |
| Можно создать объект | да | нет | нет |
| Хранит состояние (поля) | да | да | нет |
| Можно унаследовать | один | один | несколько |
| Абстрактные члены | нет | да | да, и методы с реализацией по умолчанию |

| Модификатор | Где видно |
| --- | --- |
| `public` (по умолчанию) | везде |
| `private` | внутри класса; для функции верхнего уровня — внутри файла |
| `protected` | в классе и его наследниках |
| `internal` | внутри модуля (например, модуля `app`) |

### 1.10 Лямбды и функции высшего порядка

Лямбда — функция без имени, которую можно сохранить в переменную или передать как аргумент. Тип функции записывается так: `(Double) -> Double` — принимает `Double`, возвращает `Double`; `(String) -> Unit` — принимает строку и ничего не возвращает.

```kotlin
val waterFilter: (Int) -> Int = { level -> level / 2 }

fun printFinalTemperature(
    initial: Double,
    conversion: (Double) -> Double       // функция высшего порядка
) { println(conversion(initial)) }

printFinalTemperature(27.0) { c -> (9.0 / 5.0) * c + 32 }   // trailing lambda
printFinalTemperature(350.0, { k -> k - 273.15 })           // в скобках тоже можно

fun encodeMsg(msg: String, encode: (String) -> String) = encode(msg)
fun reverse(s: String) = s.reversed()
encodeMsg("abc", ::reverse)          // ссылка на функцию
encodeMsg("abc") { it.uppercase() }  // it — единственный параметр
```

- Слева от `->` параметры лямбды, справа тело; значение последней строки — результат.
- Если лямбда — **последний** параметр, её можно вынести за скобки (trailing lambda). Если она не последняя, выносить нельзя.
- Если у лямбды один параметр, его можно не объявлять и писать `it`.
- `::name` — ссылка на существующую функцию.
- Функция высшего порядка — функция, которая принимает или возвращает другую функцию. На этом построен весь Compose: `onClick = { ... }`.

### 1.11 Особые классы (лекция 3)

| Конструкция | Суть |
| --- | --- |
| `class Box<T>(val item: T)` | generics: работает с любым типом и сохраняет проверку типов |
| `data class` | класс для данных: сам создаёт `toString()`, `equals()`, `hashCode()`, `copy()` и `componentN()` для деструктуризации; нужен хотя бы один параметр `val`/`var` в первичном конструкторе |
| `Pair`, `Triple` | 2 или 3 значения: `.first`, `.second`, `.third`; `"a" to "b"` создаёт `Pair` |
| `enum class Color { RED, GREEN }` | фиксированный набор именованных констант |
| `sealed interface` / `sealed class` | закрытый набор вариантов; `when` по нему проверяет, что учтены все |
| `object` | синглтон: один экземпляр на всё приложение, обращение без скобок: `DataSource.topics` |
| `companion object` | часть класса, общая для всех его экземпляров, вызывается через имя класса (аналог `static`) |
| extension: `fun Int.isOdd() = this % 2 == 1` | добавляет функцию к существующему типу, не меняя его; `private`-члены ему недоступны |

```kotlin
data class Movie(val id: Int, val title: String, val isFavorite: Boolean = false)
val m = Movie(1, "Dune")
val m2 = m.copy(isFavorite = true)   // новый объект, m не изменился
val (id, title) = m                  // деструктуризация
println(m)                           // Movie(id=1, title=Dune, isFavorite=false)
```

`compareTo()` у `data class` не генерируется. Два объекта `data class` с одинаковыми полями равны по `==`.

### 1.12 Коллекции

| Тип | Создание | Особенность |
| --- | --- | --- |
| `List` | `listOf`, `mutableListOf` | порядок есть, повторы разрешены |
| `Array` | `arrayOf`, `intArrayOf` | размер фиксирован, элементы можно менять |
| `Set` | `setOf`, `mutableSetOf` | без повторов: `setOf(1, 2, 2, 3)` даёт `[1, 2, 3]` |
| `Map` | `mapOf("a" to 1)`, `mutableMapOf` | пары ключ–значение, ключи уникальны |

`listOf` создаёт неизменяемый список: у него нет `add` и `remove`. Изменяемый — `mutableListOf`.

Основные операции (каждая возвращает **новую** коллекцию, исходная не меняется):

- `filter { it > 1 }` — оставляет подходящие элементы.
- `map { it * 10 }` — преобразует каждый элемент.
- `flatten()` — склеивает вложенные списки: `[[1, 2], [3]]` → `[1, 2, 3]`.
- `sortedBy { }`, `first()`, `sum()`, `count { }`, `forEach { }`, `any { }`.

```kotlin
listOf(1, 2, 3).filter { it > 1 }.map { it * 10 }   // [20, 30]
movies.filter { it.isWatched }.map { it.title }
```

`filter` по умолчанию работает сразу (eager) и создаёт промежуточные списки. `asSequence()` делает цепочку ленивой (lazy): элементы обрабатываются по одному, а `toList()` собирает результат.

### 1.13 Пакеты и файлы

`package org.example.game` пишется первой строкой файла. В одном `.kt`-файле может быть несколько классов и функций верхнего уровня. Чужой класс подключают через `import`.

## 2. Android Studio, проект и сборка (лекция 4.1)

### 2.1 Android Studio

Android Studio — официальная среда разработки (IDE) для Android, построена на IntelliJ IDEA. В ней есть редактор кода с подсказками, эмулятор, отладчик, Logcat, Preview для Compose и инструменты сборки.

Новый проект создают из шаблона **Empty Activity** (Compose). При создании задают:

- **Name** — имя приложения, его видит пользователь.
- **Package name** — уникальный идентификатор приложения (например, `com.example.tiptime`), обычно в виде перевёрнутого домена. Два приложения с одним package name на телефоне быть не могут.
- **Save location** — папка проекта.
- **Minimum SDK** — самая старая версия Android, на которой приложение запустится. Чем ниже, тем больше устройств поддерживается, но тем меньше новых API можно использовать без проверок.

### 2.2 Структура проекта

| Часть | Что внутри |
| --- | --- |
| `manifests/AndroidManifest.xml` | описание приложения: activities, какой экран запускается первым (launcher), разрешения, иконка, имя, класс `Application` |
| `kotlin+java` (`java`) | исходный код, например `MainActivity.kt` и папка `ui/theme` с `Color.kt`, `Type.kt`, `Theme.kt` |
| `res` | ресурсы: `drawable` (картинки), `mipmap` (иконки приложения), `values` (`strings.xml`, `colors.xml`, `themes.xml`), `font` (шрифты) |
| `Gradle Scripts` | файлы сборки: `build.gradle.kts` проекта и модуля, `settings.gradle.kts`, `libs.versions.toml` |

Папки тестов: `src/test` — локальные тесты на JVM, `src/androidTest` — тесты на устройстве или эмуляторе (подробнее в разделе 6).

### 2.3 MainActivity и точка входа Compose

```kotlin
class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            TipTimeTheme {
                TipTimeLayout()
            }
        }
    }
}
```

- Activity — один экран (или контейнер для экранов) приложения. `ComponentActivity` — базовый класс для Compose.
- `onCreate` вызывается при создании Activity, здесь настраивают интерфейс.
- `setContent { }` — точка входа Compose: внутри описывается весь UI.
- Тема (`TipTimeTheme`) оборачивает содержимое и задаёт цвета, шрифты и формы.
- `enableEdgeToEdge()` растягивает приложение под системные панели; тогда контенту нужны отступы `safeDrawingPadding()` или `innerPadding` из `Scaffold`.

### 2.4 Gradle

Gradle — система сборки: компилирует код, упаковывает APK/AAB, скачивает библиотеки (зависимости).

- `build.gradle.kts` проекта — общие настройки и плагины.
- `app/build.gradle.kts` модуля — настройки приложения: `applicationId`, `minSdk`, `targetSdk`, `compileSdk`, `versionCode`, `versionName`, `buildFeatures { compose = true }`, блок `dependencies`.
- `libs.versions.toml` — каталог версий: все версии библиотек в одном месте, в коде на них ссылаются как `libs.androidx.room.runtime`.
- `implementation(...)` подключает библиотеку, `ksp(...)` — процессор аннотаций, генерирующий код (например, компилятор Room), `testImplementation` и `androidTestImplementation` — библиотеки только для тестов.
- После изменения Gradle-файлов нужно нажать **Sync Now**, иначе изменения не применятся.

| Параметр | Значение |
| --- | --- |
| `minSdk` | минимальная версия Android, на которой работает приложение |
| `targetSdk` | версия, под которую приложение рассчитано и протестировано |
| `compileSdk` | версия SDK, против которой компилируется код |
| `versionCode` | целое число версии, растёт с каждым релизом |
| `versionName` | версия для людей, например `1.0` |

### 2.5 Манифест

`AndroidManifest.xml` сообщает системе, из чего состоит приложение:

- `<application>` с иконкой, именем, темой и, если есть, своим классом `android:name=".WatchlistApp"`;
- `<activity>` с `intent-filter` `MAIN`/`LAUNCHER` — экран, открывающийся из лаунчера;
- `<uses-permission>` — разрешения, например `android.permission.INTERNET` или `android.permission.CAMERA`.

### 2.6 Ресурсы

- **Строки** хранят в `res/values/strings.xml`, а не в коде: так их проще менять и переводить на другие языки (для каждого языка своя папка `values-xx`).
- Для каждого ресурса генерируется числовой id в классе `R`: `R.string.app_name`, `R.drawable.art1`, `R.font.cabin_bold`. Тип у id — `Int`.
- Имена файлов ресурсов: только строчные латинские буквы, цифры и `_`. `Cabin-Bold.ttf`, `My Photo.jpg` сломают сборку.
- Растровые картинки (`.jpg`, `.png`, `.webp`) при увеличении размываются. Векторные (`.xml`, создаются через Vector Asset) всегда чёткие. SVG напрямую положить в `drawable` нельзя — его импортируют через Vector Asset.
- Строка с параметром: `<string name="tip_amount">Tip Amount: %s</string>` и `stringResource(R.string.tip_amount, tip)` — positional formatting.

### 2.7 Запуск и отладка

- **Эмулятор** (AVD) создаётся в **Device Manager**: выбирают модель телефона и образ системы.
- **Реальный телефон:** Настройки → О телефоне → 7 раз нажать **Build number**, чтобы открыть режим разработчика, затем включить **USB debugging**.
- **Logcat** показывает логи и ошибки приложения; `Log.d("TAG", "message")` пишет туда сообщение.
- `Unresolved reference` чаще всего означает, что нет импорта или ресурса с таким именем. `Alt+Enter` предлагает добавить импорт.
- Ошибка (error) не даёт собрать проект. Предупреждение (warning), например перечёркнутый устаревший (deprecated) API, сборку не ломает.

## 3. Основы Jetpack Compose (лекция 4.2, HW5)

Jetpack Compose — **декларативный** способ строить UI на Kotlin без XML. Вы описываете, *как должен выглядеть* экран при текущих данных, а не *как его менять* шаг за шагом. Когда данные меняются, Compose сам перерисовывает нужные части.

### 3.1 Composable-функции

```kotlin
@Composable
fun Greeting(name: String, modifier: Modifier = Modifier) {
    Text(text = "Hello, $name!", modifier = modifier)
}

@Preview(showBackground = true)
@Composable
fun GreetingPreview() {
    MyAppTheme { Greeting("Android") }
}
```

Правила:

- Перед функцией стоит аннотация `@Composable`.
- Имя пишется с заглавной буквы (PascalCase), как у класса.
- Функция описывает UI и обычно ничего не возвращает (`Unit`).
- Вызвать composable можно только из другого composable (или из `setContent`).
- `@Preview` показывает функцию в Android Studio без запуска приложения. Такая функция не имеет параметров (или все они со значениями по умолчанию) и тоже помечается `@Composable`. Чтобы цвета в Preview были правильными, содержимое оборачивают в тему.
- Хорошая практика: composable принимает параметр `modifier: Modifier = Modifier` и передаёт его своему корневому элементу. Так вызывающий может настроить отступы и размер снаружи.

### 3.2 Text, Image, Icon, Button, Spacer

- **Text** — текст. Параметры: `text` (только `String`; число нужно превратить через `toString()` или шаблон), `fontSize`, `fontWeight`, `color`, `textAlign`, `maxLines`, `style = MaterialTheme.typography.bodyLarge`.
- **Image** (пакет `androidx.compose.foundation`): `Image(painter = painterResource(R.drawable.x), contentDescription = ...)`. Картинка рисуется своими цветами — для фотографий и иллюстраций.
- **contentDescription** читает screen reader (TalkBack) для незрячих. Для декоративной картинки пишут `null`, чтобы её не озвучивать.
- **contentScale:** `ContentScale.Crop` — заполнить место и обрезать лишнее, `Fit` — показать целиком с сохранением пропорций (могут остаться поля), `FillBounds` — растянуть с искажением.
- **Icon** (пакет `material3`) — значок; перекрашивается в цвет из темы (`LocalContentColor`).
- **Button** — `Button(onClick = { ... }) { Text("OK") }`: `onClick` — лямбда, содержимое кнопки — тоже composable.
- **Spacer** — пустой элемент заданного размера между другими: `Spacer(Modifier.height(16.dp))`.

### 3.3 Единицы размеров

- **dp** (density-independent pixels) — размеры и отступы. Выглядят одинаково на экранах с разной плотностью пикселей.
- **sp** (scale-independent pixels) — только размер текста (`fontSize`, `lineHeight`, `letterSpacing`). Учитывает настройку размера шрифта, выбранную пользователем.

### 3.4 Layout: Column, Row, Box

| Layout | Как располагает детей | Вдоль главной оси | Поперёк главной оси |
| --- | --- | --- | --- |
| `Column` | сверху вниз | `verticalArrangement` | `horizontalAlignment` |
| `Row` | слева направо | `horizontalArrangement` | `verticalAlignment` |
| `Box` | слоями друг на друге, последний сверху | — | `contentAlignment`, у ребёнка `Modifier.align(...)` |

- **Arrangement** распределяет детей и промежутки вдоль главной оси: `Arrangement.Center`, `SpaceBetween` (первый и последний по краям), `SpaceEvenly`, `SpaceAround`, `spacedBy(8.dp)` (фиксированный промежуток).
- **Alignment** выравнивает поперёк оси: у `Column` — `Alignment.Start/CenterHorizontally/End`, у `Row` — `Alignment.Top/CenterVertically/Bottom`.
- `Column` и `Row` сами **не прокручиваются**. Для прокрутки нужен `Modifier.verticalScroll(rememberScrollState())` или ленивый список.

### 3.5 Modifier

Modifier — цепочка настроек элемента: размер, отступы, фон, клики, прокрутка, форма. Модификаторы применяются **по порядку**, поэтому порядок меняет результат:

```kotlin
Modifier.background(Color.Red).padding(16.dp)   // красный фон занимает и область отступа
Modifier.padding(16.dp).background(Color.Red)   // отступ снаружи, красный только внутри
```

| Modifier | Что делает |
| --- | --- |
| `padding(16.dp)`, `padding(horizontal = 8.dp)` | отступ вокруг содержимого |
| `fillMaxWidth()` / `fillMaxSize()` | растянуть на всю доступную ширину / всё место |
| `size(72.dp)`, `width()`, `height()` | точный размер |
| `sizeIn(minHeight = 72.dp)` | границы размера: не меньше / не больше |
| `weight(1f)` | доля свободного места внутри `Row` или `Column`; при весах 1f и 2f второй вдвое больше |
| `background(color)` | фон |
| `clip(RoundedCornerShape(8.dp))` | обрезать по форме |
| `clickable { }` | реакция на нажатие |
| `aspectRatio(1f)` | соотношение сторон (1f — квадрат) |
| `align(Alignment.End)` | выравнивание одного ребёнка внутри родителя |
| `wrapContentWidth(Alignment.End)` | ширина по содержимому и прижать вправо |
| `verticalScroll(rememberScrollState())` | вертикальная прокрутка обычного `Column` (например, для landscape) |
| `safeDrawingPadding()`, `statusBarsPadding()` | отступы от системных панелей и выреза камеры |

`weight` доступен только внутри `Row` и `Column`: это расширение их scope (`RowScope`, `ColumnScope`). Элемент с `weight(1f)` в `Row` занимает всё место, которое осталось после детей с фиксированным размером.

### 3.6 Пример: карточка из HW5

```kotlin
Card(elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)) {
    Row(
        modifier = Modifier.fillMaxWidth().padding(16.dp).sizeIn(minHeight = 72.dp)
    ) {
        Column(modifier = Modifier.weight(1f)) {          // текст занимает остаток ширины
            Text(stringResource(hero.nameRes), style = MaterialTheme.typography.displaySmall)
            Text(stringResource(hero.descriptionRes), style = MaterialTheme.typography.bodyLarge)
        }
        Spacer(Modifier.width(16.dp))
        Box(Modifier.size(72.dp).clip(RoundedCornerShape(8.dp))) {
            Image(painterResource(hero.imageRes), contentDescription = null)
        }
    }
}
```

Текст слева растягивается на всё свободное место, картинка 72×72 dp справа со скруглением 8 dp, между ними 16 dp, карточка не ниже 72 dp и с тенью 2 dp.

### 3.7 Где что лежит (импорты)

| Что | Пакет |
| --- | --- |
| `Text`, `Button`, `Card`, `Icon`, `Scaffold`, `MaterialTheme` | `androidx.compose.material3` |
| `Image` | `androidx.compose.foundation` |
| `Row`, `Column`, `Box`, `Spacer`, `padding`, `size` | `androidx.compose.foundation.layout` |
| `LazyColumn`, `items` | `androidx.compose.foundation.lazy` |
| `LazyVerticalGrid`, `GridCells` | `androidx.compose.foundation.lazy.grid` |
| `stringResource`, `painterResource` | `androidx.compose.ui.res` |
| `dp`, `sp` | `androidx.compose.ui.unit` |
| `@StringRes`, `@DrawableRes` | `androidx.annotation` |

## 4. Состояние и взаимодействие (лекция 5, HW4)

UI — функция от состояния. Вы меняете state, а Compose сам перерисовывает те части экрана, которые от него зависят.

### 4.1 State, composition, recomposition

- **State** — любое значение, которое меняется во время работы приложения: текст в поле, положение переключателя, номер текущей картины, список фильмов.
- **Composition** — описание UI, которое Compose строит, вызывая composable-функции. Первый запуск называется *initial composition*.
- **Recomposition** — повторный вызов composable-функций, когда изменился state, который они **читают**. Перерисовывается не весь экран, а только зависящие от этого state функции.
- Recomposition запускается только при изменении **наблюдаемого** состояния, созданного через `mutableStateOf` (или пришедшего из `StateFlow` через `collectAsState`). Обычная переменная `var x = 0` recomposition не вызывает: Compose о её изменении не знает.
- Composable может вызываться очень часто и в любом порядке, поэтому он должен быть быстрым и без побочных эффектов.
- State нельзя менять прямо в теле composable — получится бесконечный цикл recomposition. Меняют его в обработчиках событий: `onClick`, `onValueChange`, `onCheckedChange`.

### 4.2 mutableStateOf и remember

- `mutableStateOf(x)` создаёт наблюдаемый объект `MutableState` со значением в `.value`. Compose следит за чтением и записью `.value`.
- `remember { ... }` сохраняет объект в Composition между вызовами функции. Без него при каждой recomposition `mutableStateOf("")` создавался бы заново и значение сбрасывалось бы.
- Нужны **оба**: `mutableStateOf` говорит Compose, *когда* перерисовывать, `remember` — *что не терять* при перерисовке.
- Без `remember` Android Studio предупреждает: *Creating a state object during composition without using remember*.

```kotlin
var amountInput by remember { mutableStateOf("") }
```

- `by` — делегирование свойства Kotlin: пишем `amountInput` вместо `amountInput.value`. Нужны импорты `androidx.compose.runtime.getValue` и `setValue`.
- С `by` переменную объявляют через `var` (её переприсваивают). Без `by` пишут `val amountInput = remember { mutableStateOf("") }` и меняют `amountInput.value`: сама «коробка» та же, меняется содержимое.
- `State<T>` — только чтение, `MutableState<T>` — чтение и запись.

Эволюция кода в HW4 (Tip Time):

1. `val amountInput = "0"` — поле всегда показывает 0: это обычная константа.
2. `var amountInput = mutableStateOf("0")` — всё равно 0: при каждой recomposition состояние создаётся заново.
3. `var amountInput by remember { mutableStateOf("") }` — ввод работает.

Цепочка при вводе: символ → `onValueChange` → `amountInput = it` → Compose замечает изменение → recomposition → поле и текст Tip Amount показывают новое значение.

### 4.3 remember и rememberSaveable

При повороте экрана, смене языка или темы Android **пересоздаёт Activity** (configuration change). Composition строится заново, и всё, что хранил `remember`, теряется.

| Что переживает | `remember` | `rememberSaveable` | ViewModel |
| --- | --- | --- | --- |
| Recomposition | да | да | да |
| Поворот, смена языка или темы | нет | да | да |
| Process death (система убила процесс в фоне) | нет | да | нет (без `SavedStateHandle`) |
| Полное закрытие приложения пользователем | нет | нет | нет |

- `rememberSaveable` сохраняет значение в `Bundle`. Хранит простые типы (`String`, `Int`, `Boolean`) и `Parcelable`; для других типов нужен свой `Saver`.
- Импорт: `androidx.compose.runtime.saveable.rememberSaveable`.
- `rememberScrollState()` тоже запоминает позицию прокрутки с сохранением при повороте.
- Пережить полное закрытие приложения может только то, что записано на диск: Room, DataStore, файлы (раздел 10).

### 4.4 State hoisting

**State hoisting** («подъём состояния») — перенос состояния из дочернего composable в вызывающий (родительский). Дочерний становится **stateless**: он не хранит состояние, а получает два параметра:

- `value: T` — текущее значение для отображения;
- `onValueChange: (T) -> Unit` — событие, через которое ребёнок просит родителя изменить значение.

```kotlin
@Composable
fun TipTimeLayout() {                                // stateful
    var amountInput by remember { mutableStateOf("") }
    EditNumberField(
        value = amountInput,                           // state — вниз
        onValueChange = { amountInput = it }          // событие — вверх
    )
}

@Composable
fun EditNumberField(value: String, onValueChange: (String) -> Unit) {   // stateless
    TextField(value = value, onValueChange = onValueChange)
}
```

- **Unidirectional data flow (UDF):** данные идут вниз, события — вверх.
- Зачем: один источник правды (single source of truth), состояние доступно нескольким composable, компонент можно переиспользовать (в HW4 один `EditNumberField` для суммы и для процента), его легко тестировать и показывать в Preview с любыми значениями.
- Куда поднимать: как минимум до **ближайшего общего родителя** всех composable, которые этот state читают или меняют.
- Вниз передают значения и лямбды, а не сам объект `MutableState`.

|  | Stateful | Stateless |
| --- | --- | --- |
| Состояние | хранит сам (`remember` внутри) | получает через параметры |
| Пример из HW4 | `TipTimeLayout`, `ArtSpaceLayout` | `EditNumberField`, `RoundTheTipRow`, `DisplayController` |
| Переиспользование и тесты | сложнее | проще |

Stateless-компонент с пустым обработчиком ничего не меняет: `Switch(checked = roundUp, onCheckedChange = {})` не переключится, пока родитель не обновит `roundUp`.

### 4.5 TextField и клавиатура (HW4)

| Параметр | Что делает |
| --- | --- |
| `value` | текст, который показывает поле; `TextField` сам себя **не** обновляет |
| `onValueChange` | лямбда при каждом вводе, новый текст приходит в `it` |
| `label` | подпись внутри поля («Bill Amount»), при вводе поднимается вверх |
| `singleLine = true` | одна горизонтально прокручиваемая строка |
| `leadingIcon` | иконка в начале поля |
| `keyboardOptions` | настройки экранной клавиатуры |

```kotlin
keyboardOptions = KeyboardOptions.Default.copy(
    keyboardType = KeyboardType.Number,   // цифровая клавиатура
    imeAction = ImeAction.Next            // кнопка «Далее» — фокус на следующее поле
)
```

- `KeyboardType`: `Text`, `Number`, `Email`, `Password`, `Phone`, `Uri`. Это лишь подсказка для клавиатуры, а не проверка ввода: буквы всё равно можно вставить.
- `ImeAction`: `Next` (следующее поле), `Done` (закрыть клавиатуру), а также `Search`, `Send`, `Go`, `Previous`, `Default`, `None`.
- `KeyboardOptions.Default.copy(...)` берёт стандартные настройки и меняет только указанные.
- `TextField` всегда работает со `String`. Число получают так: `amountInput.toDoubleOrNull() ?: 0.0` — пустая строка или «12abc» дадут `0.0`, исключения не будет.
- Чтобы у двух полей были разные кнопки и подписи, `keyboardOptions` и `label` сделали параметрами `EditNumberField`. Подпись передают как `@StringRes label: Int` и читают через `stringResource(label)`.

### 4.6 Switch, вычисления, форматирование (HW4)

- **Switch** — переключатель: `checked` (Boolean, текущее положение) и `onCheckedChange` (вызывается при нажатии). В Tip Time он включал округление чаевых вверх.
- `kotlin.math.ceil(x)` округляет вверх: `ceil(1.5) = 2.0`.
- `NumberFormat.getCurrencyInstance().format(2.0)` форматирует сумму по локали устройства: `$2.00`.
- Итог Tip Time: счёт 100 и чаевые 20% → `$20.00`; счёт 10 и 15% → `$1.50`, с округлением → `$2.00`.

```kotlin
@VisibleForTesting
internal fun calculateTip(amount: Double, tipPercent: Double = 15.0, roundUp: Boolean): String {
    var tip = tipPercent / 100 * amount
    if (roundUp) tip = kotlin.math.ceil(tip)
    return NumberFormat.getCurrencyInstance().format(tip)
}
```

### 4.7 Art Space (HW4, проект)

Галерея из трёх картин с кнопками Previous и Next. Одно состояние `currentArtwork` (1–3) определяет и картинку, и название, и автора, и год — значения вычисляются из него и не рассинхронизируются.

```kotlin
var currentArtwork by remember { mutableStateOf(1) }

val imageRes = when (currentArtwork) {
    1 -> R.drawable.art1
    2 -> R.drawable.art2
    else -> R.drawable.art3
}

onNextClick = { currentArtwork = when (currentArtwork) { 1 -> 2; 2 -> 3; else -> 1 } }
onPreviousClick = { currentArtwork = when (currentArtwork) { 1 -> 3; 2 -> 1; else -> 2 } }
```

- Next листает по кругу: 1 → 2 → 3 → 1. Previous: 1 → 3 → 2 → 1.
- Нажатие меняет `currentArtwork` → recomposition → на экране новая картина. Вручную вызывать перерисовку не нужно.
- Секции: `ArtworkWall` (Surface с тенью + Image с `ContentScale.Fit`), `ArtworkDescriptor` (Surface с названием, автором жирным и годом), `DisplayController` (Row с `Arrangement.SpaceBetween` и двумя кнопками).
- Порядок работы над проектом: статичный UI с пустыми `onClick = {}` → определить, какие элементы меняются → завести state → псевдокод логики → `when` в обработчиках.
- `Surface` — контейнер с фоном (`color`) и тенью (`shadowElevation`).

## 5. Списки, сетки, Material 3 и темы (лекция 6, HW5)

### 5.1 Column против LazyColumn

|  | `Column` | `LazyColumn` |
| --- | --- | --- |
| Что создаёт | всех детей сразу | только видимые элементы (и немного про запас) |
| Прокрутка | не встроена | встроена |
| Когда использовать | мало фиксированных элементов: форма, карточка | длинный или растущий список, данные из сети или БД |

`LazyColumn` — аналог `RecyclerView` из старого Android. `LazyRow` — то же по горизонтали.

```kotlin
LazyColumn(
    contentPadding = PaddingValues(16.dp),
    verticalArrangement = Arrangement.spacedBy(8.dp)
) {
    item { Header() }                              // один элемент
    items(dogs, key = { it.id }) { dog ->          // элемент для каждого объекта списка
        DogItem(dog)
    }
}
```

- `items(list) { item -> }` работает только внутри Lazy-контейнеров. Порядок в списке = порядок на экране.
- `key` помогает Compose отличать элементы, когда список меняется (вставка, удаление).
- `contentPadding` — отступ содержимого внутри прокручиваемой области (список при этом занимает весь экран). `Modifier.padding` — отступ вокруг всего списка, он уменьшает сам список.

### 5.2 Сетки: LazyVerticalGrid (HW5, Courses)

```kotlin
LazyVerticalGrid(
    columns = GridCells.Fixed(2),
    verticalArrangement = Arrangement.spacedBy(8.dp),
    horizontalArrangement = Arrangement.spacedBy(8.dp),
    modifier = Modifier.padding(8.dp)
) {
    items(DataSource.topics) { topic -> TopicCard(topic) }
}
```

- `columns` — обязательный параметр, без него ошибка компиляции.
- `GridCells.Fixed(2)` — ровно 2 колонки на любом экране; ширина колонок делится поровну.
- `GridCells.Adaptive(150.dp)` — столько колонок, сколько поместится при ширине каждой не меньше 150 dp; на широком экране колонок больше.
- Элементы заполняются слева направо, затем следующий ряд: 14 тем при 2 колонках дают 7 рядов.
- Сетка ленивая и прокручивается сама.

### 5.3 Модель данных и источник данных (HW5)

Цепочка «данные → экран» в HW5:

1. **Модель** (`data class Topic` / `Hero`) описывает поля одного элемента.
2. **Ресурсы** (`strings.xml`, `res/drawable`) хранят тексты и картинки; в модели лежат только их id.
3. **Источник данных** (`object DataSource` / `HeroesRepository`) хранит готовый `listOf(...)`.
4. **Ленивый список** (`LazyVerticalGrid` / `LazyColumn`) перебирает его через `items`.
5. **Карточка** (`TopicCard` / `HeroListItem`) превращает id в текст и картинку через `stringResource` и `painterResource`.
6. **Тема** (`MaterialTheme`) задаёт карточкам цвета, шрифты и формы.

```kotlin
data class Topic(
    @StringRes val name: Int,          // id строки, а не текст
    val availableCourses: Int,
    @DrawableRes val imageRes: Int
)

object DataSource {
    val topics = listOf(
        Topic(R.string.architecture, 58, R.drawable.architecture),
        Topic(R.string.crafts, 121, R.drawable.crafts)
    )
}
```

- `@StringRes` и `@DrawableRes` — подсказки для Lint: этот `Int` должен быть id строки или картинки. Если передать не тот ресурс, Lint предупредит. Тип они не меняют.
- `R.string.x` — число (`Int`), а `stringResource(R.string.x)` — строка (`String`). `stringResource` вызывается только внутри composable и берёт перевод по языку телефона.
- `Text(topic.availableCourses)` не скомпилируется: `Text` ждёт `String`. Нужно `topic.availableCourses.toString()` или `"${topic.availableCourses}"`.

### 5.4 Material Design 3

Material 3 — дизайн-система Google: готовые цвета, типографика, формы и компоненты (пакет `androidx.compose.material3`; старая библиотека — `material`).

- **Card** — карточка с фоном, скруглёнными углами и тенью, может быть кликабельной. По умолчанию берёт форму `MaterialTheme.shapes.medium`. Тень: `elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)`. Содержимое `Card` — это `ColumnScope`: элементы внутри идут столбиком, а чтобы поставить их в ряд, кладут `Row`.
- **Scaffold** — каркас экрана со слотами `topBar`, `bottomBar`, `floatingActionButton`, `snackbarHost`. В содержимое передаёт `innerPadding`, его нужно применить (например, в `contentPadding` у списка), иначе первый элемент спрячется под верхней панелью. Код без него соберётся и запустится — это ошибка вёрстки, а не компиляции.
- **TopAppBar** — заголовок слева, **CenterAlignedTopAppBar** — по центру. Они помечены как экспериментальные, нужна аннотация `@OptIn(ExperimentalMaterial3Api::class)`.
- Слот — это параметр типа `@Composable () -> Unit`, содержимое для которого передаёт вызывающий.

```kotlin
Scaffold(topBar = { HeroesTopAppBar() }) { innerPadding ->
    LazyColumn(contentPadding = innerPadding) {
        items(HeroesRepository.heroes) { hero ->
            HeroListItem(hero, Modifier.padding(horizontal = 16.dp, vertical = 8.dp))
        }
    }
}
```

### 5.5 Тема: цвета, шрифты, формы (HW5, Superheroes)

`MaterialTheme` хранит и раздаёт всем вложенным composable три вещи: `colorScheme`, `typography`, `shapes`. Обращение: `MaterialTheme.colorScheme.primary`, `MaterialTheme.typography.titleMedium`, `MaterialTheme.shapes.small`. Берите цвета из темы, а не `Color.Blue`: тогда тема меняется в одном месте и тёмный режим работает автоматически.

**Цвета по ролям:**

| Роль | Значение |
| --- | --- |
| `primary` / `onPrimary` | главный цвет / цвет текста и иконок поверх него |
| `secondary`, `tertiary` | дополнительные акценты |
| `background` | фон экрана |
| `surface` | фон карточек, панелей, диалогов |
| `error` | цвет ошибок |

Схемы собирают через `lightColorScheme(...)` и `darkColorScheme(...)` в `Color.kt`/`Theme.kt`.

```kotlin
@Composable
fun SuperheroesTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    dynamicColor: Boolean = false,
    content: @Composable () -> Unit
) {
    val colorScheme = when {
        dynamicColor && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S -> {
            val context = LocalContext.current
            if (darkTheme) dynamicDarkColorScheme(context) else dynamicLightColorScheme(context)
        }
        darkTheme -> DarkColors
        else -> LightColors
    }
    MaterialTheme(colorScheme = colorScheme, typography = Typography, shapes = Shapes, content = content)
}
```

- `isSystemInDarkTheme()` возвращает `true`, если на телефоне включена тёмная тема. Работает на любой версии Android.
- **Dynamic color** — цвета приложения из обоев телефона, есть только с Android 12 (`VERSION_CODES.S`). В Superheroes выключен (`dynamicColor = false`). Ветки `when` проверяются по порядку, поэтому на Android 12+ при включённом dynamic color он важнее `DarkColors`. Тёмная тема работает и без dynamic color.
- `content: @Composable () -> Unit` — сюда передаётся всё приложение.

**Типографика:** пять групп стилей — `display`, `headline`, `title`, `body`, `label` — в размерах `Large`, `Medium`, `Small` (например, `displaySmall`, `bodyLarge`). `TextStyle` задаёт `fontFamily`, `fontWeight`, `fontSize`, `lineHeight`, `letterSpacing`.

```kotlin
val Cabin = FontFamily(
    Font(R.font.cabin_regular, FontWeight.Normal),   // 400
    Font(R.font.cabin_bold, FontWeight.Bold)          // 700
)
val Typography = Typography(
    displayLarge = TextStyle(fontFamily = Cabin, fontWeight = FontWeight.Normal, fontSize = 30.sp)
)
```

Шрифты лежат в `res/font`, доступ — через `R.font.xxx`.

**Формы:**

```kotlin
val Shapes = Shapes(
    small = RoundedCornerShape(8.dp),
    medium = RoundedCornerShape(16.dp),
    large = RoundedCornerShape(16.dp)
)
```

**Edge-to-edge:** приложение рисуется на весь экран под прозрачными системными панелями. `SideEffect` используют, чтобы изменить что-то вне Compose (например, цвет статус-бара); перечёркнутый `statusBarColor` — устаревший API, это предупреждение, а не ошибка.

## 6. Автоматическое тестирование (HW4)

Автотесты быстрее и надёжнее ручной проверки. Главное — они ловят поломки старого кода после новых изменений (регрессию).

### 6.1 Два вида тестов

|  | Local test | Instrumentation test |
| --- | --- | --- |
| Папка | `app/src/test` | `app/src/androidTest` |
| Где запускается | на компьютере, на JVM, без эмулятора | на эмуляторе или телефоне |
| Что проверяет | логику: функции, классы, ViewModel | UI и взаимодействие пользователя |
| Скорость | быстрые | медленнее: собирается отдельный тестовый APK |
| Пример из HW4 | `TipCalculatorTests.calculateTip_20PercentNoRoundup` | `TipUITests.calculate_20_percent_tip` |

### 6.2 Local test

```kotlin
class TipCalculatorTests {
    @Test
    fun calculateTip_20PercentNoRoundup() {
        val amount = 10.00
        val tipPercent = 20.00
        val expectedTip = NumberFormat.getCurrencyInstance().format(2)
        val actualTip = calculateTip(amount = amount, tipPercent = tipPercent, roundUp = false)
        assertEquals(expectedTip, actualTip)
    }
}
```

- `@Test` помечает функцию как тест JUnit.
- `assertEquals(expected, actual)` — тест проходит, если значения равны. Порядок важен: **сначала ожидаемое**, потом фактическое; иначе сообщение об ошибке будет перепутано.
- Ожидаемое значение форматируют тем же `NumberFormat`, чтобы тест не зависел от локали устройства.
- Имя теста описывает сценарий и ожидаемый результат: `calculateTip_20PercentNoRoundup`.
- Чтобы тест из другого файла увидел функцию `calculateTip`, её видимость поменяли с `private` на `internal` (виден внутри модуля). Аннотация `@VisibleForTesting` видимость **не меняет** — она только помечает, что функция открыта ради тестов.
- Запуск — зелёная стрелка у класса или функции; результат «1 passed».

### 6.3 Instrumentation (UI) test

```kotlin
class TipUITests {
    @get:Rule
    val composeTestRule = createComposeRule()

    @Test
    fun calculate_20_percent_tip() {
        composeTestRule.setContent {
            TipTimeTheme { TipTimeLayout() }
        }
        composeTestRule.onNodeWithText("Bill Amount").performTextInput("10")
        composeTestRule.onNodeWithText("Tip Percentage").performTextInput("20")
        val expectedTip = NumberFormat.getCurrencyInstance().format(2)
        composeTestRule.onNodeWithText("Tip Amount: $expectedTip")
            .assertExists("No node with this text was found.")
    }
}
```

| API | Назначение |
| --- | --- |
| `@get:Rule val composeTestRule = createComposeRule()` | правило, которое даёт тесту доступ к Compose UI |
| `setContent { }` | показать UI внутри теста |
| `onNodeWithText("Bill Amount")` | найти элемент (node) по тексту |
| `performTextInput("10")` | ввести текст, как пользователь |
| `performClick()` | нажать на элемент |
| `assertExists("...")` | проверить, что элемент есть на экране; строка — сообщение при падении |

`createComposeRule` используют только в UI-тестах в `androidTest`, в локальных тестах его нет.

## 7. Жизненный цикл, архитектура, ViewModel (лекция 7)

Логику экрана выносят из composable в ViewModel: он переживает поворот экрана и отдаёт UI готовое состояние.

### 7.1 Жизненный цикл Activity

| Метод | Когда вызывается | Что обычно делают |
| --- | --- | --- |
| `onCreate()` | Activity создаётся | настраивают UI (`setContent`), инициализируют |
| `onStart()` | становится видимой |  |
| `onResume()` | на переднем плане, пользователь может взаимодействовать | запускают камеру, анимации |
| `onPause()` | теряет фокус, частично перекрыта (например, диалогом) | останавливают то, что не должно работать без фокуса |
| `onStop()` | больше не видна (свернули, открыли другое приложение) | освобождают тяжёлые ресурсы, сохраняют данные |
| `onDestroy()` | уничтожается (закрыли или configuration change) | финальная очистка |

- Поворот экрана: `onPause → onStop → onDestroy → onCreate → onStart → onResume`. Activity пересоздаётся полностью, поэтому всё, что хранилось только в ней или в `remember`, теряется.
- Нажали Home: `onPause → onStop`. Вернулись: `onRestart → onStart → onResume`.
- Закрыли кнопкой «Назад» или из списка недавних: `onPause → onStop → onDestroy`.
- **Configuration change** — изменение конфигурации устройства: поворот, смена языка, тёмной темы, размера окна.
- **Process death** — система убивает процесс свёрнутого приложения, когда не хватает памяти. При возврате приложение создаётся заново, восстанавливается только сохранённое в `Bundle` (`rememberSaveable`, `SavedStateHandle`) и на диске.

### 7.2 Слои и MVVM

Рекомендуемая архитектура Android делит приложение на слои:

- **UI layer** — composables (рисуют и сообщают о действиях пользователя) и ViewModel (держит состояние экрана и логику).
- **Data layer** — Repository и источники данных: сеть (Retrofit), база (Room), настройки (DataStore), файлы.

MVVM — Model–View–ViewModel:

| Слой | Что делает | Пример |
| --- | --- | --- |
| Model | данные и бизнес-правила, работа с источниками | `Movie`, `LocalMovieRepository`, Room, Retrofit |
| View | рисует состояние и передаёт события | `CatalogScreen`, `DetailScreen` |
| ViewModel | хранит UI state, обрабатывает события, обращается к Repository | `CatalogViewModel` |

Правила зависимостей: View знает ViewModel, ViewModel знает Repository, Repository знает источники данных. Обратно — нет. View не обращается к Model напрямую. ViewModel не хранит ссылок на composable, Activity или её `Context`: Activity пересоздаётся, а ViewModel живёт дольше, и такая ссылка вызывает утечку памяти.

**Unidirectional data flow** на уровне архитектуры: state идёт от ViewModel к View, события (нажатия) — от View к ViewModel. Тот же принцип, что и в state hoisting (раздел 4.4), только наверху стоит ViewModel.

### 7.3 ViewModel

- Класс, наследующий `androidx.lifecycle.ViewModel`.
- Переживает configuration change (поворот), но не полное закрытие приложения и не process death (без `SavedStateHandle`).
- `viewModelScope` — область корутин ViewModel; все запущенные в ней корутины отменяются, когда ViewModel уничтожается (`onCleared`).
- В composable получают через `viewModel()`: одна и та же ViewModel вернётся после поворота. Создавать её через `remember { MyViewModel() }` неправильно — она не переживёт поворот.
- Если ViewModel нужны параметры (например, Repository), её создают через `ViewModelProvider.Factory` (`viewModelFactory { initializer { ... } }`).

### 7.4 UI state и StateFlow

**UI state** — всё, что нужно для отрисовки экрана, собранное в одном `data class`.

```kotlin
data class CounterUiState(val count: Int = 0, val isLoading: Boolean = false)

class CounterViewModel : ViewModel() {
    private val _uiState = MutableStateFlow(CounterUiState())
    val uiState: StateFlow<CounterUiState> = _uiState.asStateFlow()   // наружу только чтение

    fun increment() {
        _uiState.update { it.copy(count = it.count + 1) }
    }
}

@Composable
fun CounterScreen(viewModel: CounterViewModel = viewModel()) {
    val uiState by viewModel.uiState.collectAsState()
    Column {
        Text("Count: ${uiState.count}")
        Button(onClick = { viewModel.increment() }) { Text("+1") }
    }
}
```

- `StateFlow` — поток, который **всегда хранит текущее значение** (`.value`), требует начальное значение и сразу отдаёт последнее значение новому подписчику.
- `MutableStateFlow` можно менять, `StateFlow` — только читать. Приватное поле `_uiState` меняет только ViewModel, наружу отдаётся `uiState` через `asStateFlow()`, поэтому экран не может изменить состояние в обход ViewModel.
- `update { it.copy(...) }` безопасно меняет значение на основе предыдущего.
- `collectAsState()` превращает `StateFlow` в Compose `State`, и экран перерисовывается при каждом новом значении. Без него экран не обновится. `collectAsStateWithLifecycle()` вдобавок перестаёт собирать значения, когда приложение в фоне.
- Состояния загрузки удобно описывать `sealed interface` (`Loading`, `Success(data)`, `Error`), тогда `when` на экране обязан обработать все варианты.

Частые ошибки: менять state прямо из composable, забыть `private` у `_uiState`, держать `MutableStateFlow` публичным, создавать ViewModel через `remember`, хранить в ViewModel `Context` Activity.

## 8. Навигация и адаптивный UI (лекция 8)

### 8.1 Основные понятия Navigation Compose

| Понятие | Что это |
| --- | --- |
| `NavController` | объект, который хранит текущий экран и историю и переключает экраны (`navigate`, `popBackStack`, `navigateUp`); создаётся через `rememberNavController()`, один на граф навигации |
| `NavHost` | composable-контейнер, который показывает текущий экран; в нём перечислены все маршруты и стартовый (`startDestination`) |
| Route (маршрут) | строка-адрес экрана: `"catalog"`, `"detail/{movieId}"` |
| `composable(route) { }` | описание экрана для маршрута внутри `NavHost` |
| `navArgument` + `NavType` | аргумент маршрута и его тип (`IntType`, `StringType`, `BoolType`) |
| Back stack | стопка открытых экранов: `navigate` кладёт экран сверху, «Назад» снимает верхний |

### 8.2 Пример с аргументом

```kotlin
val navController = rememberNavController()

NavHost(navController = navController, startDestination = "catalog") {
    composable("catalog") {
        CatalogScreen(onMovieClick = { id -> navController.navigate("detail/$id") })
    }
    composable(
        route = "detail/{movieId}",
        arguments = listOf(navArgument("movieId") { type = NavType.IntType })
    ) { backStackEntry ->
        val id = backStackEntry.arguments?.getInt("movieId") ?: return@composable
        DetailScreen(id, onBack = { navController.popBackStack() })
    }
}
```

- Имя аргумента в фигурных скобках маршрута должно точно совпадать с именем в `navArgument`.
- Аргумент передают прямо в строке маршрута: `navigate("detail/5")`. Вызов `navigate("detail")` без аргумента не найдёт маршрута, и приложение упадёт.
- Передают только простые данные, обычно id. Экран деталей сам забирает актуальный объект из репозитория — так сделано в Watchlist.
- `popBackStack()` снимает верхний экран и возвращает на предыдущий. Вариант `popBackStack("catalog", inclusive = false)` возвращает к указанному экрану, убирая всё выше.
- `navigateUp()` — навигация «вверх» по иерархии, обычно вешают на стрелку в верхней панели.
- При переходе можно очистить часть стека: `navigate("home") { popUpTo("login") { inclusive = true } }` — после входа кнопка «Назад» не вернёт на экран логина.
- Названия маршрутов удобно хранить в `enum class` или `object`, чтобы не опечататься в строках.
- Экрану лучше передавать не `NavController`, а лямбды (`onMovieClick`, `onBack`): так он не зависит от навигации и легче тестируется.

### 8.3 Верхняя и нижняя панели

- Верхняя панель (`TopAppBar`) обычно показывает название текущего экрана и стрелку «Назад», если можно вернуться (`navController.previousBackStackEntry != null`).
- Текущий маршрут читают через `navController.currentBackStackEntryAsState()`.
- Нижняя панель (`NavigationBar` с `NavigationBarItem`) переключает разделы приложения на узком экране.

### 8.4 Адаптивные макеты

Одно и то же приложение должно хорошо выглядеть на телефоне, планшете, складном устройстве и в горизонтальной ориентации. Для этого макет выбирают по **window size class** — категории ширины окна, а не по типу устройства.

| Window width size class | Ширина | Типичные устройства | Что показывать (list–detail) | Навигация |
| --- | --- | --- | --- | --- |
| Compact | < 600 dp | телефон вертикально | список; деталь на отдельном экране | нижняя панель |
| Medium | 600–840 dp | планшет вертикально, раскрытый foldable | список и деталь рядом | navigation rail сбоку |
| Expanded | > 840 dp | планшет горизонтально, desktop | список и деталь рядом | navigation drawer |

```kotlin
val windowSize = calculateWindowSizeClass(this)   // в Activity
when (windowSize.widthSizeClass) {
    WindowWidthSizeClass.Compact -> ListOnlyLayout()
    WindowWidthSizeClass.Medium,
    WindowWidthSizeClass.Expanded -> ListAndDetailLayout()
}
```

- Раскладка **list–detail**: на узком экране список и детали — разные экраны, на широком они стоят рядом.
- Поворот или раскрытие складного телефона меняет класс размера — это то же приложение с другим макетом, а состояние хранится в ViewModel и не теряется.
- На больших экранах удобна `LazyVerticalGrid` с `GridCells.Adaptive`, которая сама добавляет колонки.
- Проверяют макеты через Preview с разными `widthDp` и на эмуляторах планшета и foldable.

## 9. Корутины и работа с интернетом (лекция 9, Watchlist)

### 9.1 Зачем нужны корутины

**Main thread** (UI thread) рисует интерфейс и обрабатывает нажатия. Если занять его долгой работой (сеть, диск, тяжёлые вычисления), приложение зависает, а через несколько секунд система показывает диалог **ANR** (Application Not Responding). Сетевой запрос на главном потоке Android запрещает совсем: `NetworkOnMainThreadException`.

**Корутина** — работа, которую можно приостановить и продолжить позже, не блокируя поток. Она намного легче потока: тысячи корутин могут работать на нескольких потоках. Корутина — это не отдельный процесс и не отдельный поток.

### 9.2 Основные понятия

| Понятие | Значение |
| --- | --- |
| `suspend fun` | функция, которая может приостановиться без блокировки потока; вызывается только из корутины или другой `suspend`-функции |
| `delay(1000)` | приостанавливает корутину на 1 с, поток свободен (в отличие от `Thread.sleep`) |
| `launch { }` | запускает корутину без результата («запустил и забыл»), возвращает `Job` |
| `async { } / await()` | запускает корутину с результатом (`Deferred`), `await()` ждёт его |
| `runBlocking { }` | блокирует текущий поток до конца блока; для `main` и тестов, не для UI |
| `CoroutineScope` | область, в которой живут корутины: `viewModelScope`, `lifecycleScope`, `rememberCoroutineScope()` |
| `Dispatcher` | на каких потоках выполняется корутина |
| `withContext(Dispatchers.IO) { }` | временно переносит работу на другой dispatcher и возвращает результат |

| Dispatcher | Для чего |
| --- | --- |
| `Dispatchers.Main` | UI: обновление состояния, работа с экраном |
| `Dispatchers.IO` | сеть, файлы, база данных |
| `Dispatchers.Default` | тяжёлые вычисления: сортировка, разбор больших данных |

Отдельных диспетчеров «Network» или «Database» нет: и сеть, и база работают на `IO`.

```kotlin
fun main() = runBlocking {
    launch { delay(1000); println("World!") }
    println("Hello,")                // Hello, → через секунду World!
}

fun main() = runBlocking {
    val a = async { delay(1000); 10 }
    val b = async { delay(1000); 20 }
    println(a.await() + b.await())    // 30 примерно через 1 с: обе задачи идут одновременно
}
```

**Structured concurrency:** корутины живут внутри scope; отмена scope отменяет все дочерние корутины, а родитель ждёт завершения детей. `viewModelScope` отменяется, когда ViewModel очищается, поэтому запросы ушедшего экрана не висят в памяти.

### 9.3 HTTP, REST, JSON

Клиент (приложение) отправляет запрос на URL сервера, сервер отвечает данными и кодом состояния (status code).

| HTTP-метод | Действие | CRUD |
| --- | --- | --- |
| `GET` | получить данные | Read |
| `POST` | создать запись | Create |
| `PUT` | изменить запись | Update |
| `DELETE` | удалить запись | Delete |

| Коды | Значение | Примеры |
| --- | --- | --- |
| 2xx | успех | 200 OK, 201 Created |
| 4xx | ошибка запроса (виноват клиент) | 400 Bad Request, 401 Unauthorized, 404 Not Found |
| 5xx | ошибка сервера | 500 Internal Server Error |

- **REST** — стиль API, в котором у каждого вида данных свой адрес (endpoint), а действие задаётся HTTP-методом: `GET /movie/popular`, `GET /movie/5`.
- **Base URL** — общая часть адреса (`https://api.themoviedb.org/3/`), к ней добавляется путь endpoint.
- **JSON** — текстовый формат данных: `{ }` — объект, `[ ]` — массив, `"key": value`. Пример: `{"id": 1, "title": "Dune", "genres": ["Sci-Fi"]}`.

### 9.4 Retrofit

Retrofit — библиотека, которая превращает Kotlin-интерфейс с аннотациями в HTTP-запросы. Под ним работает HTTP-клиент OkHttp. Разбор JSON делает конвертер: kotlinx.serialization (лекция, Mars Photos) или Gson (Watchlist).

Что нужно для работы с сетью:

1. Разрешение в манифесте: `<uses-permission android:name="android.permission.INTERNET" />` (обычное, у пользователя его не спрашивают).
2. Зависимости Retrofit и конвертера в Gradle и Sync.
3. Вызов в корутине (`suspend`-метод) и обработка ошибок.

```kotlin
private const val BASE_URL = "https://android-kotlin-fun-mars-server.appspot.com"

private val retrofit = Retrofit.Builder()
    .addConverterFactory(Json.asConverterFactory("application/json".toMediaType()))
    .baseUrl(BASE_URL)
    .build()

interface MarsApiService {
    @GET("photos")
    suspend fun getPhotos(): List<MarsPhoto>
}

object MarsApi {
    val retrofitService: MarsApiService by lazy { retrofit.create(MarsApiService::class.java) }
}
```

- `object` + `by lazy` — один экземпляр сервиса на приложение, создаётся при первом обращении.
- Метод Retrofit должен быть `suspend` (или возвращать `Call<T>`), иначе Retrofit не сможет создать вызов. С `suspend` запрос идёт в корутине и не блокирует главный поток.

| Аннотация Retrofit | Значение | Пример |
| --- | --- | --- |
| `@GET("path")`, `@POST`, `@PUT`, `@DELETE` | HTTP-метод и путь | `@GET("movie/popular")` |
| `@Path("id")` | подстановка в путь | `@GET("movie/{id}")` + `@Path("id") id: Int` → `movie/5` |
| `@Query("api_key")` | параметр после `?` | `?api_key=abc` |
| `@Body` | тело запроса (для POST/PUT), объект превращается в JSON | `@POST("movies") suspend fun add(@Body m: MovieDto)` |

`getMovie(5, "abc")` с `@GET("movie/{id}")`, `@Path("id")` и `@Query("api_key")` даст адрес `.../movie/5?api_key=abc`.

Аннотация `@Query` есть и в Retrofit (параметр URL), и в Room (SQL-запрос) — это разные аннотации из разных библиотек.

### 9.5 Разбор JSON и DTO

```kotlin
@Serializable                       // kotlinx.serialization
data class MarsPhoto(
    val id: String,
    @SerialName("img_src") val imgSrc: String
)

data class MovieDto(                // Gson (Watchlist)
    val id: Int,
    val title: String,
    @SerializedName("poster_path") val posterPath: String?
)
```

- `@SerialName` (kotlinx) и `@SerializedName` (Gson) связывают ключ JSON с другим именем свойства: `img_src` → `imgSrc`.
- **DTO** (Data Transfer Object) — класс, повторяющий структуру ответа API. Затем его превращают в модель приложения (`toMovie()`). Зачем: формат API может меняться независимо от модели, которую использует UI.
- Поля, которых может не быть в ответе, делают nullable (`String?`).

### 9.6 Состояния загрузки и ошибки

```kotlin
sealed interface MarsUiState {
    data class Success(val photos: List<MarsPhoto>) : MarsUiState
    object Error : MarsUiState
    object Loading : MarsUiState
}

class MarsViewModel : ViewModel() {
    var marsUiState: MarsUiState by mutableStateOf(MarsUiState.Loading)
        private set

    init { getMarsPhotos() }

    fun getMarsPhotos() {
        viewModelScope.launch {
            marsUiState = MarsUiState.Loading
            marsUiState = try {
                MarsUiState.Success(MarsApi.retrofitService.getPhotos())
            } catch (e: IOException) {
                MarsUiState.Error          // нет сети, тайм-аут
            } catch (e: HttpException) {
                MarsUiState.Error          // ответ 404, 500 и т. д.
            }
        }
    }
}
```

- В Watchlist использовались четыре состояния: `Loading`, `Success`, `Error`, `Empty`, а на экране ошибки была кнопка Retry.
- Нет интернета — `IOException` (например, `UnknownHostException`). Ответ с кодом 4xx или 5xx — `HttpException`, её ловят отдельно.
- Результат репозитория можно оборачивать в `Result<T>`: `Result.success(list)` или `Result.failure(e)`.

### 9.7 Загрузка картинок: Coil

```kotlin
AsyncImage(
    model = ImageRequest.Builder(LocalContext.current).data(photo.imgSrc).crossfade(true).build(),
    error = painterResource(R.drawable.ic_broken_image),
    placeholder = painterResource(R.drawable.loading_img),
    contentDescription = stringResource(R.string.mars_photo),
    contentScale = ContentScale.Crop
)
```

- `AsyncImage` из библиотеки Coil сама скачивает картинку по URL в фоне, декодирует и кэширует её.
- `placeholder` показывается на время загрузки, `error` — если не удалось.
- Нужен `https://`: обычный `http://` Android блокирует по умолчанию.
- Нужно то же разрешение `INTERNET`.

### 9.8 Секретные ключи (Watchlist)

Ключ API (например, TMDB) не пишут в код, чтобы он не попал в открытый репозиторий. Его кладут в `local.properties` (файл в `.gitignore`), а Gradle при сборке переносит его в класс `BuildConfig`: `BuildConfig.TMDB_API_KEY`. `HttpLoggingInterceptor` из OkHttp печатает запросы и ответы в Logcat для отладки.

## 10. Хранение данных: SQL, Room, Repository, DataStore (лекция 10, Watchlist)

### 10.1 Зачем хранить данные на устройстве

Переменные, `remember` и ViewModel живут в оперативной памяти и теряются при полном закрытии приложения. **Персистентность** (persistence) — данные остаются после закрытия и перезапуска. Для неё данные записывают на диск.

| Способ | Для чего | Пример |
| --- | --- | --- |
| Room | много записей одного типа, поиск, сортировка, связи | список фильмов, заметки, инвентарь |
| DataStore | несколько простых настроек «ключ → значение» | тёмная тема, язык, вид списка |
| Файлы | документы, изображения, большие сырые данные | фото, JSON-экспорт, `note.txt` |

Правило выбора — по форме данных: много записей → Room, несколько настроек → DataStore, целые документы → файлы.

### 10.2 SQL

**Реляционная база данных** хранит данные в таблицах. Столбцы — поля (имя, цена), строки — записи. **Primary key** — уникальный идентификатор строки, обычно `id`. В Android встроена **SQLite** — лёгкая база в одном файле.

```sql
SELECT * FROM items;                                    -- все строки и столбцы
SELECT name, price FROM items WHERE price > 10;         -- фильтр
SELECT * FROM items ORDER BY name ASC;                  -- сортировка (DESC — по убыванию)
SELECT COUNT(*) FROM items;                             -- количество строк
INSERT INTO items (name, price, quantity) VALUES ('Apple', 1.5, 20);
UPDATE items SET quantity = 15 WHERE id = 1;
DELETE FROM items WHERE id = 1;
```

- `WHERE` отбирает строки, `ORDER BY` сортирует, `COUNT(*)` считает, `LIMIT` ограничивает число строк.
- `UPDATE` или `DELETE` **без `WHERE`** затронут **все** строки таблицы.

**CRUD** — четыре базовые операции с данными:

| Операция | SQL | Room | HTTP |
| --- | --- | --- | --- |
| Create | `INSERT` | `@Insert` | `POST` |
| Read | `SELECT` | `@Query("SELECT ...")` | `GET` |
| Update | `UPDATE` | `@Update` | `PUT` |
| Delete | `DELETE` | `@Delete` или `@Query("DELETE ...")` | `DELETE` |

### 10.3 Room

Room — библиотека Jetpack поверх SQLite. Вы пишете Kotlin-классы и интерфейсы с аннотациями, Room генерирует код и **проверяет SQL-запросы при компиляции**. Компилятор Room подключается через KSP: `ksp(libs.androidx.room.compiler)`.

Три части Room:

| Часть | Аннотация | Что это |
| --- | --- | --- |
| Entity | `@Entity` | класс = таблица, объект = строка, свойство = столбец |
| DAO | `@Dao` | интерфейс с операциями чтения и записи; реализацию генерирует Room |
| Database | `@Database` | абстрактный класс-наследник `RoomDatabase`: список таблиц, версия, доступ к DAO |

```kotlin
@Entity(tableName = "items")
data class Item(
    @PrimaryKey(autoGenerate = true) val id: Int = 0,   // id выдаст база; для нового объекта передаём 0
    val name: String,
    val price: Double,
    val quantity: Int
)

@Dao
interface ItemDao {
    @Insert(onConflict = OnConflictStrategy.IGNORE)
    suspend fun insert(item: Item)

    @Update
    suspend fun update(item: Item)

    @Delete
    suspend fun delete(item: Item)

    @Query("SELECT * FROM items WHERE id = :id")
    fun getItem(id: Int): Flow<Item>

    @Query("SELECT * FROM items ORDER BY name ASC")
    fun getAllItems(): Flow<List<Item>>
}

@Database(entities = [Item::class], version = 1, exportSchema = false)
abstract class InventoryDatabase : RoomDatabase() {
    abstract fun itemDao(): ItemDao

    companion object {
        @Volatile private var Instance: InventoryDatabase? = null

        fun getDatabase(context: Context): InventoryDatabase =
            Instance ?: synchronized(this) {
                Room.databaseBuilder(context, InventoryDatabase::class.java, "item_database")
                    .build()
                    .also { Instance = it }
            }
    }
}
```

- **Запись** (`insert`, `update`, `delete`) — `suspend`-функции: разовая операция с диском, Room выполнит её не на главном потоке.
- **Чтение списка** возвращает `Flow` и не помечается `suspend`: такой запрос сам присылает новый список при каждом изменении таблицы, и экран обновляется автоматически — перезагружать список после `insert` вручную не нужно.
- Обычный синхронный запрос (`fun getAll(): List<Item>`, без `suspend` и `Flow`), вызванный с главного потока, Room запрещает и бросает исключение.
- Параметры в `@Query` пишутся через двоеточие: `WHERE id = :id`.
- `OnConflictStrategy`: `REPLACE` — заменить существующую запись с тем же ключом, `IGNORE` — пропустить новую, `ABORT` — ошибка.
- `@Update` и `@Delete` ищут строку по primary key: с неверным `id` ничего не изменится.
- **Версия базы.** Если изменить Entity (добавить поле), нужно повысить `version` и написать миграцию (`Migration`) или добавить `.fallbackToDestructiveMigration()`, которая удалит старые данные. Иначе приложение упадёт: старая схема на диске не совпадет с новой. Во время разработки достаточно переустановить приложение.
- `exportSchema` — сохранять ли схему базы в JSON-файл для истории версий.
- **Singleton:** экземпляр базы дорого создавать, поэтому он один на приложение. `@Volatile` делает значение сразу видимым всем потокам, `synchronized` не даёт двум потокам создать две базы одновременно.

Частые ошибки с Room из лекции: работа с базой на главном потоке; изменили Entity, но оставили `version = 1`; `@Update` или `@Delete` с неверным `id`; несколько экземпляров базы вместо одного.

### 10.4 Repository

**Repository** — единственное место, из которого ViewModel получает данные. ViewModel не знает, откуда они берутся: из Room, из сети или из обоих сразу.

```kotlin
interface ItemsRepository {                                      // что умеет
    fun getAllItemsStream(): Flow<List<Item>>
    suspend fun insertItem(item: Item)
}

class OfflineItemsRepository(private val itemDao: ItemDao) : ItemsRepository {   // как делает
    override fun getAllItemsStream() = itemDao.getAllItems()
    override suspend fun insertItem(item: Item) = itemDao.insert(item)
}
```

- Интерфейс описывает «что», класс — «как». Реализацию легко заменить: в тестах — на поддельную (fake), в проде — на версию с кэшем и сетью.
- Зависимости (DAO, репозитории) создают в одном месте — контейнере зависимостей (`AppContainer`) или классе `Application` — и передают в конструктор (dependency injection).

**ViewModel превращает `Flow` из репозитория в `StateFlow`:**

```kotlin
val homeUiState: StateFlow<HomeUiState> =
    itemsRepository.getAllItemsStream()
        .map { HomeUiState(it) }
        .stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(5_000L),
            initialValue = HomeUiState()
        )
```

- `stateIn` делает из холодного `Flow` горячий `StateFlow` с начальным значением.
- `SharingStarted.WhileSubscribed(5_000)` — поток работает, пока есть подписчики, и ещё 5 секунд после ухода последнего. Поворот экрана занимает меньше 5 секунд, поэтому загрузка не перезапускается. `SharingStarted.Eagerly` — поток стартует сразу и работает постоянно.
- `combine(flowA, flowB, flowC) { a, b, c -> ... }` склеивает несколько потоков в один и пересчитывает результат при изменении любого из них.

Полная цепочка: **Entity (строка) → DAO (SQL) → Database (даёт DAO) → Repository → ViewModel (`stateIn`) → Compose (`collectAsState`)**.

### 10.5 DataStore

**Preferences DataStore** — хранилище небольших настроек «ключ → значение». Современная замена `SharedPreferences`: работает через корутины и `Flow` и не блокирует UI. SQL-запросов, таблиц и связей в нём нет, для тысяч записей он не подходит. (Есть ещё Proto DataStore для типизированных объектов, но в курсе использовался Preferences.)

```kotlin
private val Context.dataStore by preferencesDataStore(name = "settings")   // один раз на файл

class SettingsRepository(private val dataStore: DataStore<Preferences>) {
    private val DARK_THEME = booleanPreferencesKey("dark_theme")

    val darkTheme: Flow<Boolean> = dataStore.data
        .catch { if (it is IOException) emit(emptyPreferences()) else throw it }
        .map { prefs -> prefs[DARK_THEME] ?: false }

    suspend fun setDarkTheme(value: Boolean) {
        dataStore.edit { prefs -> prefs[DARK_THEME] = value }
    }
}
```

- Ключи типизированы: `booleanPreferencesKey`, `stringPreferencesKey`, `intPreferencesKey`.
- Чтение: `dataStore.data` — `Flow<Preferences>`, дальше `map { it[KEY] ?: default }`. При первом запуске ключа нет, `it[KEY]` даст `null`, поэтому значение по умолчанию через `?:` обязательно (без него тип был бы `Boolean?`).
- Запись: `dataStore.edit { it[KEY] = value }` — `suspend`, вызывают из корутины.
- `catch` с `emit(emptyPreferences())` не даёт ошибке чтения файла уронить приложение.

### 10.6 Класс Application (Watchlist)

`Application` создаётся один раз при запуске процесса, до любой Activity, и живёт пока жив процесс. В Watchlist `WatchlistApp.onCreate()` вызывает `LocalMovieRepository.init(this)` и `SettingsRepository.init(this)`: базе и DataStore нужен `Context`, а репозитории должны быть одни на всё приложение. Класс нужно прописать в манифесте: `android:name=".WatchlistApp"`. Используется именно application context, а не context Activity, чтобы не было утечек памяти.

## 11. Фоновая работа, продвинутый Compose, функции устройства (лекция 11)

Главное различие лекции: работа, привязанная к экрану, — это корутина; работа, которую надо гарантированно довести до конца даже после закрытия приложения, — WorkManager.

### 11.1 Корутины: отмена и ошибки

- `launch` возвращает `Job`; `job.cancel()` отменяет корутину, `job.join()` ждёт её завершения.
- Отмена кооперативна: корутина останавливается в точках приостановки (`delay`, другие `suspend`-вызовы) с `CancellationException`. Блок `finally` выполняется и при отмене.
- Отмена родительского scope отменяет все дочерние корутины (structured concurrency).
- `CancellationException` нельзя «проглатывать». Это подкласс `Exception`, поэтому `catch (e: Exception)` его тоже поймает и сломает отмену. Правильно пробрасывать его отдельным `catch`, который стоит **раньше** общего:

```kotlin
viewModelScope.launch {
    try {
        repository.load()
    } catch (e: CancellationException) {
        throw e                         // отмена идёт дальше
    } catch (e: Exception) {
        _error.value = e.message        // остальные ошибки показываем
    }
}
```

### 11.2 Flow

**Flow** — асинхронный поток значений во времени.

```kotlin
fun countdown(): Flow<Int> = flow {
    for (i in 3 downTo 1) {
        delay(1000)
        emit(i)                   // отдать значение
    }
}

countdown()
    .filter { it != 2 }
    .map { "Tick $it" }
    .collect { println(it) }      // Tick 3, Tick 1
```

- `emit` отдаёт значение, `collect` подписывается и получает их (это `suspend`-функция).
- Операторы `map`, `filter`, `combine`, `catch`, `onEach` создают новые потоки.

|  | Flow | StateFlow |
| --- | --- | --- |
| Тип | **холодный** (cold): ничего не делает без `collect`, каждый подписчик запускает его заново | **горячий** (hot): живёт независимо от подписчиков |
| Начальное значение | не нужно | обязательно |
| Текущее значение | нет | всегда есть, `.value` |
| Новый подписчик | получает всё с начала | сразу получает последнее значение |
| Где встречается | запросы Room, `DataStore.data` | UI state в ViewModel |

`Flow` превращают в `StateFlow` через `stateIn`. В Compose их собирают через `collectAsState()` или `collectAsStateWithLifecycle()`; второй перестаёт собирать значения, когда приложение в фоне, и экономит ресурсы.

### 11.3 WorkManager

WorkManager — библиотека для отложенной, но **гарантированной** фоновой работы: синхронизация данных, загрузка файлов на сервер, бэкап, напоминания. Задача выполнится, даже если пользователь закроет приложение или перезагрузит телефон.

| Понятие | Что это |
| --- | --- |
| `Worker` / `CoroutineWorker` | класс с самой работой в `doWork()`, возвращает `Result.success()`, `Result.failure()` или `Result.retry()` |
| `WorkRequest` | запрос на выполнение: `OneTimeWorkRequest` (один раз) или `PeriodicWorkRequest` (повторяется, **минимум раз в 15 минут**) |
| `Constraints` | условия запуска: есть сеть, телефон заряжается, батарея не низкая |
| `WorkManager.enqueue()` | поставить задачу в очередь |
| Цепочка | `beginWith(a).then(b).enqueue()` — задачи по порядку |
| `Data` (`workDataOf`) | входные и выходные данные задачи |
| `getWorkInfoByIdFlow(id)` | наблюдение за статусом: ENQUEUED, RUNNING, SUCCEEDED, FAILED |

```kotlin
class UploadWorker(ctx: Context, params: WorkerParameters) : CoroutineWorker(ctx, params) {
    override suspend fun doWork(): Result = try {
        uploadPhotos()
        Result.success()
    } catch (e: Exception) {
        Result.retry()
    }
}

val constraints = Constraints.Builder()
    .setRequiredNetworkType(NetworkType.CONNECTED)
    .setRequiresCharging(true)
    .build()

val upload = OneTimeWorkRequestBuilder<UploadWorker>().setConstraints(constraints).build()
workManager.beginWith(compressRequest).then(upload).enqueue()
```

| Ситуация | Чем делать |
| --- | --- |
| Загрузить данные для открытого экрана | корутина в `viewModelScope` |
| Отправить файлы на сервер, даже если приложение закроют | WorkManager |
| Синхронизировать раз в час при наличии Wi-Fi | `PeriodicWorkRequest` + `Constraints` |

### 11.4 Side effects в Compose

**Side effect** — изменение чего-то за пределами composable: запуск сетевого запроса, показ Snackbar, подписка на датчик, запись в лог. Прямо в теле функции его делать нельзя: composable вызывается непредсказуемо часто.

| Инструмент | Когда использовать |
| --- | --- |
| `LaunchedEffect(key)` | запустить корутину, когда composable появился на экране; перезапуск при смене `key`, отмена при уходе с экрана |
| `rememberCoroutineScope()` | запустить корутину из события, например в `onClick` (показать Snackbar, прокрутить список) |
| `DisposableEffect(key)` | подписаться на что-то и отписаться в `onDispose { }` (listeners, датчики) |
| `SideEffect` | выполнить код после каждой успешной recomposition (например, передать цвет статус-бара) |

```kotlin
LaunchedEffect(movieId) {            // перезапуск, если movieId меняется
    viewModel.load(movieId)
}

val scope = rememberCoroutineScope()
Button(onClick = { scope.launch { snackbarHostState.showSnackbar("Saved") } }) { Text("Save") }
```

### 11.5 Переиспользуемые composable и анимации

- Хороший компонент — маленький, stateless, с параметром `modifier: Modifier = Modifier` и с `@Preview`.
- **Slot API:** параметр `content: @Composable () -> Unit` — содержимое задаёт вызывающий. Так устроены `Button`, `Card`, `Scaffold`.
- `animate*AsState` (`animateColorAsState`, `animateDpAsState`, `animateFloatAsState`) — плавно меняет значение при его изменении.
- `AnimatedVisibility(visible)` — анимация появления и исчезновения.
- `AnimatedContent`, `Crossfade` — анимация смены содержимого.
- `Modifier.animateContentSize()` — плавное изменение размера (например, раскрытие карточки).
- `derivedStateOf { }` — состояние, вычисленное из другого. Полезно, когда исходное значение меняется часто, а результат редко: например, показывать кнопку «Наверх», когда `listState.firstVisibleItemIndex > 0`. Recomposition происходит только при смене результата.

### 11.6 Разрешения

- **Обычные** (normal), например `INTERNET`, только объявляются в манифесте и выдаются при установке.
- **Опасные** (dangerous) — камера, микрофон, локация, контакты. Их объявляют в манифесте **и** запрашивают у пользователя во время работы, в момент, когда функция нужна. Приложение должно корректно работать и при отказе.

```kotlin
val launcher = rememberLauncherForActivityResult(
    ActivityResultContracts.RequestPermission()
) { granted ->
    if (granted) openCamera() else showMessage("Camera permission needed")
}

Button(onClick = { launcher.launch(Manifest.permission.CAMERA) }) { Text("Open camera") }
```

`rememberLauncherForActivityResult` запускает системное окно (запрос разрешения, выбор файла, камера) и получает результат в лямбду.

### 11.7 Камера: CameraX

CameraX — библиотека Jetpack для работы с камерой. Возможности описаны как **use cases**:

- `Preview` — показ изображения с камеры на экране;
- `ImageCapture` — съёмка фото;
- `ImageAnalysis` — анализ кадров (распознавание QR-кодов, лиц);
- `VideoCapture` — запись видео.

Use cases привязывают к жизненному циклу через `cameraProvider.bindToLifecycle(...)`, и камера сама включается и выключается вместе с экраном. Нужно разрешение `CAMERA`. В Compose предпросмотр показывают через `PreviewView` внутри `AndroidView` (вставка классического View в Compose).

### 11.8 Файлы

- **Internal storage** — личная папка приложения, доступна только ему, разрешение не нужно. `context.filesDir` — постоянные файлы, `context.cacheDir` — временные, система может их удалить. Чтение и запись: `openFileOutput("note.txt", MODE_PRIVATE)`, `openFileInput("note.txt")`. Файлы удаляются вместе с приложением.
- **Общие файлы** (фото, документы для других приложений) — через `MediaStore` или системный выбор файла.
- **Storage Access Framework (SAF)** — системный диалог, в котором пользователь сам выбирает файл или место сохранения. Приложению не нужны разрешения на хранилище: оно получает доступ только к выбранному файлу.

| Термин SAF | Значение |
| --- | --- |
| `Uri` | адрес файла в системе (не путь в папке) |
| `ContentResolver` | читает и пишет по `Uri`: `openInputStream`, `openOutputStream` |
| `ActivityResultContracts.CreateDocument` | диалог «куда сохранить файл» |
| `ActivityResultContracts.OpenDocument` | диалог «какой файл открыть» |
| `use { }` | автоматически закрывает поток, даже при ошибке |

### 11.9 Firebase

Firebase — набор облачных сервисов Google для приложений:

| Сервис | Зачем |
| --- | --- |
| Authentication | вход по email, Google и другим аккаунтам |
| Cloud Firestore | облачная NoSQL-база: **документы** в **коллекциях**, синхронизация в реальном времени |
| Cloud Storage | хранение файлов (фото, видео) |
| Crashlytics | отчёты о падениях |
| Cloud Messaging (FCM) | push-уведомления |

Подключение: создать проект в консоли Firebase, добавить туда Android-приложение по package name, скачать `google-services.json` в папку `app`, подключить Gradle-плагин `google-services` и библиотеки нужных сервисов.

## 12. Проект Watchlist: как всё собрано вместе

Watchlist — командное приложение для учёта фильмов. Каталог популярных фильмов с TMDB, экран деталей, списки «Хочу посмотреть», «Просмотрено» и «Избранное», добавление своих фильмов, тёмная тема, экспорт и импорт списка в JSON. В нём собраны почти все темы курса.

### 12.1 Этапы

| Неделя | Что сделали | Темы |
| --- | --- | --- |
| Week 12 | архитектура, каталог, детали, добавление, списки, навигация | MVVM, ViewModel, StateFlow, Compose, Navigation Compose, `movieId` как аргумент |
| Week 13, Requirement 8 | загрузка фильмов из интернета | Retrofit, Gson, DTO, корутины, состояния Loading / Success / Error / Empty, Retry, Coil |
| Week 13, Requirement 9 | сохранение данных на устройстве | Room (Entity, DAO, Database, CRUD, Flow), DataStore (тёмная тема), Application-класс |
| Week 14, Requirement 10 | продвинутая функция: файлы | Storage Access Framework, JSON-экспорт и импорт, `Dispatchers.IO` |
| Week 14, Requirement 11 | финал | интеграция, README, GitHub, защита |

Распределение работы: Imangali — Room, DataStore, все ViewModel и состояния экранов; Ulas — экраны Compose, компоненты, Coil, Settings; Yertay — навигация, Retrofit и API, экспорт и импорт.

### 12.2 Архитектура и путь данных

**Retrofit (TMDB) или Room → Repository → ViewModel (StateFlow) → Compose-экран.** Нажатие кнопки идёт вверх (экран → ViewModel → Repository → база), а новые данные возвращаются вниз через `Flow`.

| Слой MVVM | Классы в проекте |
| --- | --- |
| Model | `Movie`, `LocalMovieRepository`, `RemoteMovieRepository`, `SettingsRepository`, `BackupRepository` |
| ViewModel | `CatalogViewModel`, `DetailViewModel`, `SettingsViewModel` и др. |
| View | `CatalogScreen`, `DetailScreen`, экраны списков, добавления и настроек |

Маршруты: `catalog`, `detail/{movieId}`, `add`, `lists`, `settings`. На экран деталей передаётся только `movieId`, а не весь объект `Movie`.

### 12.3 Сеть (Requirement 8)

Как идёт запрос к TMDB:

1. `CatalogViewModel.loadMovies()` в `viewModelScope.launch` ставит `isLoading = true`.
2. Вызывает `suspend`-функцию `RemoteMovieRepository.getPopularMovies()`.
3. Репозиторий вызывает `TmdbApi` (Retrofit), получает JSON, Gson делает из него DTO, затем `toMovie()` превращает DTO в модель.
4. Результат возвращается как `Result.success(list)` или `Result.failure(e)`.
5. ViewModel снимает `isLoading`, записывает список или ошибку, `uiState` меняется, экран перерисовывается.

```kotlin
interface TmdbApi {
    @GET("movie/popular")
    suspend fun getPopularMovies(@Query("api_key") apiKey: String): MoviesResponse
}
```

Состояние экрана каталога собирается из трёх потоков:

```kotlin
val uiState: StateFlow<MoviesUiState> =
    combine(_isLoading, _errorMessage, movies) { loading, error, list ->
        when {
            loading -> MoviesUiState.Loading
            error != null -> MoviesUiState.Error(error)
            list.isEmpty() -> MoviesUiState.Empty
            else -> MoviesUiState.Success(list)
        }
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), MoviesUiState.Loading)
```

`combine` пересчитывает состояние при любом изменении и выбирает вариант по приоритету: загрузка → ошибка → пусто → успех. Начальное значение — `Loading`. Экран выбирает, что показать:

```kotlin
when (val state = uiState) {
    is MoviesUiState.Loading -> LoadingView()
    is MoviesUiState.Success -> LazyColumn { items(state.movies) { MovieCard(it) } }
    is MoviesUiState.Error   -> ErrorView(state.message, onRetry)
    is MoviesUiState.Empty   -> EmptyView()
}
```

Постеры грузятся через `AsyncImage(model = movie.posterUrl, ...)`. Ключ TMDB лежит в `local.properties` и читается через `BuildConfig`. Без интернета Retrofit бросает `UnknownHostException`, его ловят и показывают состояние Error с кнопкой Retry.

### 12.4 Локальные данные (Requirement 9)

| Из лекции (Inventory) | В Watchlist |
| --- | --- |
| `Item` | `SavedMovieEntity` (таблица `saved_movies`) |
| `ItemDao` | `MovieDao` |
| `InventoryDatabase` | `AppDatabase` (файл `watchlist.db`) |
| `ItemsRepository` | `LocalMovieRepository` |

- У фильмов TMDB положительный `id`, у своих фильмов — отрицательный, чтобы id не совпали.
- В Room фильм кладётся, только если он свой, избранный, в списке «Хочу посмотреть» или просмотренный.
- Изменение флага делается через `copy()`: `movie.copy(isFavorite = true)` создаёт новый объект, оригинал не меняется.
- Для списков используются операции коллекций: `movies.filter { it.isWatched }.map { it.title }`. Extension-функция `List<Movie>.withSavedState(...)` отмечает в каталоге, какие фильмы уже сохранены.
- Тёмная тема хранится в DataStore по ключу `dark_theme`; её `StateFlow` создаётся с `SharingStarted.Eagerly`, чтобы тема была известна сразу при запуске.
- Репозитории инициализируются в `WatchlistApp` (раздел 10.6).

### 12.5 Экспорт и импорт (Requirement 10)

Путь экспорта: кнопка → `exportLauncher.launch("watchlist_backup.json")` (контракт `CreateDocument`) → системный диалог → полученный `Uri` → `viewModel.exportTo(...)` → `BackupRepository` → Snackbar «Exported N movies».

```kotlin
suspend fun exportTo(resolver: ContentResolver, uri: Uri): Int =
    withContext(Dispatchers.IO) {                                  // файл — не на главном потоке
        val movies = local.getAllSaved()                           // все сохранённые из Room
        val json = gson.toJson(BackupFile(movies = movies.map { it.toBackup() }))
        val stream = resolver.openOutputStream(uri) ?: error("Cannot open the file")
        stream.bufferedWriter().use { it.write(json) }             // use закроет поток даже при ошибке
        movies.size
    }
```

- Если `openOutputStream` вернёт `null`, Elvis вызовет `error(...)`, исключение уйдёт в ViewModel, и пользователь увидит «Export failed».
- Импорт — обратный путь: `OpenDocument` → `openInputStream` → `gson.fromJson` → фильтр повреждённых записей → `insertAll` в Room → `Flow` сам обновит экран.
- Поля DTO бэкапа сделаны nullable, поэтому чужой или испорченный файл не роняет приложение.
- Gson: `toJson` — объект в строку JSON, `fromJson` — строка в объект.
- Разрешение `WRITE_EXTERNAL_STORAGE` не нужно: SAF даёт доступ только к выбранному файлу.

### 12.6 Другие варианты Requirement 10

Команда выбрала файлы, но можно было взять: WorkManager (надёжные фоновые задачи: `Worker`, `WorkRequest`, `Constraints`), CameraX (съёмка фото, разрешение `CAMERA`) или Firebase (Authentication, Firestore, Storage, файл `google-services.json`). Подробнее о них — в разделе 11.

### 12.7 Что когда использовать (сводка по курсу)

| Задача | Инструмент |
| --- | --- |
| Состояние внутри одного composable | `remember { mutableStateOf() }` |
| То же, но чтобы пережило поворот | `rememberSaveable` |
| Состояние экрана и логика | ViewModel + `StateFlow` |
| Данные из интернета | Retrofit + `suspend` + Repository |
| Картинка по ссылке | Coil `AsyncImage` |
| Много записей на устройстве | Room |
| Одна настройка (тема, язык) | DataStore |
| Файл, выбранный пользователем | SAF (`CreateDocument`, `OpenDocument`) |
| Тяжёлая операция без зависания UI | корутина + `Dispatchers.IO` / `Default` |
| Слить несколько потоков | `combine` |
| `Flow` → `StateFlow` | `stateIn` |
| Корутина при появлении экрана | `LaunchedEffect` |
| Корутина из `onClick` | `rememberCoroutineScope` |
| Гарантированная фоновая работа | WorkManager |
| Съёмка фото | CameraX |
| Вход, облачная база | Firebase Authentication, Firestore |
| Длинный список / сетка | `LazyColumn` / `LazyVerticalGrid` |
| Разные макеты для телефона и планшета | window size class |

## 13. Git и инструменты командной работы

В лабах каждая задача сохранялась отдельным коммитом (HW1: 10 коммитов, HW2: 7, HW5: по коммиту на шаг, например `hw5 grid items`, `hw5 superhero cards`), а проект Watchlist команда вела в общем репозитории на GitHub.

| Термин / команда | Значение |
| --- | --- |
| Repository (репозиторий) | хранилище файлов проекта и всей истории изменений |
| Commit | один сохранённый шаг с сообщением |
| `git add` | подготовить изменения к коммиту (staging) |
| `git commit -m "сообщение"` | записать коммит |
| Branch (ветка) | отдельная линия работы; `git checkout -b name` создаёт ветку и переключается на неё |
| `git push` | отправить коммиты на GitHub |
| `git pull` | забрать изменения с GitHub и влить их в свою ветку (fetch + merge) |
| `git fetch` | только скачать новое, не меняя рабочие файлы |
| `git merge` | влить другую ветку в текущую |
| Pull Request | запрос на GitHub влить ветку в `main`; его просматривают и обсуждают |
| Merge conflict | в двух ветках изменили одни и те же строки; Git ставит маркеры `<<<<<<<`, `=======`, `>>>>>>>`, а **человек** решает, что оставить; возникает при merge или pull |
| `.gitignore` | список файлов, которые не попадают в Git: `local.properties`, `build/`, `.gradle/` |

Секреты (ключи API, пароли) никогда не кладут в репозиторий: даже удалённый файл остаётся в истории коммитов.

### Инструменты Android Studio, которые встречались в курсе

| Инструмент | Зачем |
| --- | --- |
| Emulator / Device Manager | виртуальные устройства для запуска |
| Logcat | логи и ошибки приложения, текст исключений при падении |
| Preview | просмотр composable без запуска |
| Debugger | точки останова (breakpoints), пошаговое выполнение, значения переменных |
| Gradle Sync | применить изменения файлов сборки |
| Lint | предупреждения о вероятных ошибках (неверный тип ресурса, жёстко прописанный текст) |
| Vector Asset | импорт векторных иконок и SVG в `drawable` |
| Version Control | встроенная работа с Git: коммиты, ветки, разрешение конфликтов |
