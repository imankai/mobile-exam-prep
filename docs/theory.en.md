# Theory: Kotlin and Android development

<!-- English translation of docs/theory.md. The structure must match it block by block.
     {{code}} stands for the next code block of the Russian original. Build: node tools/build-textbook.js -->

## 1. The Kotlin language (lectures 1–3, HW1–HW2)

Kotlin is a statically typed language from JetBrains and the official language of Android. The type of every variable is known at compile time, `null` is forbidden by default, and almost everything (`if`, `when`, `try`) is an expression that returns a value. The code compiles to JVM bytecode and is fully compatible with Java.

### 1.1 Program, output, strings

- `fun main()` is the entry point: execution starts with it. You can declare `fun main(args: Array<String>)`, then the command-line arguments are available in `args`.
- `println(x)` prints and moves to a new line, `print(x)` prints without a line break.
- A semicolon at the end of a line is not needed.
- **String templates:** `"Hello, $name"` inserts a variable, `"Sum: ${a + b}"` inserts an expression. To print the dollar sign itself, escape it: `"\$15"`. The string `"\$${price}"` prints `$15`.
- Inside quotes `+` is an ordinary character: `"$a + $b"` gives the text `20 + 30`, not the sum.
- `+` concatenates strings: `"20" + "30"` equals `"2030"`. To add numbers, convert the strings first: `"20".toInt()`.

### 1.2 Variables and types

- `val` is a variable that can be assigned only once (read-only). `var` can be reassigned. Use `val` by default, and `var` only if the value really changes.
- The compiler infers the type (type inference): `val count = 5` is an `Int`. You can state it explicitly: `var width: Int = 12`. The type of a variable does not change after declaration: you cannot put a string into an `Int` variable.
- `val` forbids replacing the reference, but not changing the contents of the object: with `val list = mutableListOf(1)` you can call `list.add(2)`.
- Basic types: `Int`, `Long`, `Double`, `Float`, `Boolean`, `Char`, `String`. `Unit` is the "I return nothing useful" type, similar to `void`.
- Integer division drops the fractional part: `9 / 5` equals `1`, while `9.0 / 5.0` equals `1.8`. That is why in formulas (for example, the temperature conversion in HW2) all numbers are made `Double`.
- Conversions: `toInt()`, `toDouble()`, `toString()`. `toDouble()` on the string "abc" throws an exception, while `toDoubleOrNull()` returns `null`.
- Naming (HW1, the Pedometer task): functions and variables are written in `camelCase` (`stepsToCalories`, `numberOfSteps`), classes in `PascalCase`. Renaming without changing the logic is called refactoring.

### 1.3 Operators and ranges

- Arithmetic `+ - * / %`, comparison `== != < > <= >=`, logic `&& || !`.
- `==` compares values (calls `equals`), `===` compares references to the same object.
- Ranges: `1..10` includes both ends, `1 until 10` excludes 10, `10 downTo 1` goes backwards, `step 2` sets the step. `x in 13..60` checks whether a value is in the range.

### 1.4 Conditions

`if` in Kotlin is an expression, so its result can be assigned:

{{code}}

`when` replaces long `if-else if` chains and Java's `switch`. Branches are checked from top to bottom, and the **first** matching one runs. If `when` is used as an expression, it needs an `else` branch (or all `enum`/`sealed` options must be listed).

{{code}}

`when` without an argument checks arbitrary conditions, `when (x)` checks the values of `x`. There is also a type check: `is String ->`.

### 1.5 Loops

{{code}}

`while` checks the condition **before** the body, `do-while` **after** it, so the body of `do-while` runs at least once. `break` exits the loop, `continue` moves on to the next iteration. Unlike `if`, loops do not return a value.

### 1.6 Functions

{{code}}

- If the function body is in curly braces and the return type is not `Unit`, `return` is required. `fun double(x: Int): Int { x * 2 }` does not compile.
- A function without `return` returns `Unit`. `println(log("Hi"))` prints `Hi` and then `kotlin.Unit`.
- **Default parameters:** `fun alert(os: String = "Unknown OS", email: String)`. If a parameter with a default value comes first, the others are passed by name: `alert(email = "a@b.com")`. The call `alert("a@b.com")` does not compile: the string goes to `os`, and `email` is left without a value.
- **Named arguments** can be passed in any order: `alert(email = x, os = "Linux")`.
- **The DRY principle** (HW1, weather in cities): move repeated code into a function with parameters and call it several times.
- A function that returns the result of a comparison can return it directly: `return today > yesterday`; no `if/else` is needed.

### 1.7 Null safety

By default a type cannot be `null`. A `?` after the type makes it nullable: `String?`, `Int?`, `Person?`.

| Syntax | Name | What it does |
| --- | --- | --- |
| `String?` | nullable type | the value may be `null` |
| `a?.length` | safe call | makes the call only if `a` is not `null`; otherwise the whole expression is `null` |
| `a ?: 0` | Elvis operator | if the left side is `null`, takes the value on the right |
| `a!!` | not-null assertion | "I am sure it is not `null`"; throws `NullPointerException` on `null` |

{{code}}

- **Smart cast:** after the check `if (referrer != null)` the compiler lets you write `referrer.name` without `?.`.
- Without a check and without `?.`, accessing a property of a nullable variable does not compile.
- `null` inside a string template is printed as the text `null`: `"Likes to ${hobby}"` gives `Likes to null`.
- It is better to avoid `!!`: it turns a compile-time error into a crash at run time.

### 1.8 Classes and objects

{{code}}

- An object is created without the `new` keyword.
- `class B(x: Int)`: `x` is only a constructor parameter. `class C(val y: Int)`: `y` becomes a property of the object right away.
- **The primary constructor** is in the class header. `init { }` blocks run in order and form its body.
- **A secondary constructor** `constructor(...) : this(...)` must call the primary one. `init` blocks run before the body of the secondary constructor.
- **Properties with a getter and setter.** Any property can have its own `get()`, but only a `var` can have `set(value)`. Inside them, `field` is the stored value itself. A property with only `get()` and no stored value is recomputed on every access, and nothing can be assigned to it.
- A class can refer to its own type: `class Person(..., val referrer: Person?)` (HW2).
- **Methods** are functions inside a class; they see the properties of their object.

### 1.9 Inheritance, abstract, interface, visibility

In Kotlin, classes and their methods are closed (`final`) by default. To allow inheritance, mark the class `open`, and mark a method that may be overridden `open` too. In the subclass, write `override`.

{{code}}

- After the colon, name the parent with a call to its constructor: `: Phone()`.
- `super.switchOn()` calls the parent's implementation.
- There can be only one parent class, but any number of interfaces.

|  | `open class` | `abstract class` | `interface` |
| --- | --- | --- | --- |
| Can be instantiated | yes | no | no |
| Stores state (fields) | yes | yes | no |
| How many you can inherit | one | one | several |
| Abstract members | no | yes | yes, plus methods with a default implementation |

| Modifier | Where it is visible |
| --- | --- |
| `public` (default) | everywhere |
| `private` | inside the class; for a top-level function, inside the file |
| `protected` | in the class and its subclasses |
| `internal` | inside the module (for example, the `app` module) |

### 1.10 Lambdas and higher-order functions

A lambda is a function without a name that can be stored in a variable or passed as an argument. A function type is written like this: `(Double) -> Double` takes a `Double` and returns a `Double`; `(String) -> Unit` takes a string and returns nothing.

{{code}}

- The lambda's parameters are to the left of `->`, the body is to the right; the value of the last line is the result.
- If the lambda is the **last** parameter, it can be moved outside the parentheses (trailing lambda). If it is not the last one, it cannot.
- If a lambda has one parameter, you can skip declaring it and write `it`.
- `::name` is a reference to an existing function.
- A higher-order function is a function that takes or returns another function. All of Compose is built on this: `onClick = { ... }`.

### 1.11 Special classes (lecture 3)

| Construct | What it is |
| --- | --- |
| `class Box<T>(val item: T)` | generics: works with any type and keeps type checking |
| `data class` | a class for data: creates `toString()`, `equals()`, `hashCode()`, `copy()` and `componentN()` for destructuring by itself; needs at least one `val`/`var` parameter in the primary constructor |
| `Pair`, `Triple` | 2 or 3 values: `.first`, `.second`, `.third`; `"a" to "b"` creates a `Pair` |
| `enum class Color { RED, GREEN }` | a fixed set of named constants |
| `sealed interface` / `sealed class` | a closed set of options; `when` over it checks that all of them are covered |
| `object` | a singleton: one instance for the whole app, accessed without parentheses: `DataSource.topics` |
| `companion object` | a part of the class shared by all its instances, called through the class name (similar to `static`) |
| extension: `fun Int.isOdd() = this % 2 == 1` | adds a function to an existing type without changing it; it cannot access `private` members |

{{code}}

`compareTo()` is not generated for a `data class`. Two `data class` objects with the same fields are equal by `==`.

### 1.12 Collections

| Type | Creation | Feature |
| --- | --- | --- |
| `List` | `listOf`, `mutableListOf` | ordered, duplicates allowed |
| `Array` | `arrayOf`, `intArrayOf` | the size is fixed, the elements can be changed |
| `Set` | `setOf`, `mutableSetOf` | no duplicates: `setOf(1, 2, 2, 3)` gives `[1, 2, 3]` |
| `Map` | `mapOf("a" to 1)`, `mutableMapOf` | key–value pairs, keys are unique |

`listOf` creates an immutable list: it has no `add` or `remove`. The mutable one is `mutableListOf`.

Main operations (each returns a **new** collection, the original does not change):

- `filter { it > 1 }` keeps the matching elements.
- `map { it * 10 }` transforms each element.
- `flatten()` joins nested lists: `[[1, 2], [3]]` → `[1, 2, 3]`.
- `sortedBy { }`, `first()`, `sum()`, `count { }`, `forEach { }`, `any { }`.

{{code}}

By default `filter` works immediately (eager) and creates intermediate lists. `asSequence()` makes the chain lazy: elements are processed one at a time, and `toList()` collects the result.

### 1.13 Packages and files

`package org.example.game` is written on the first line of the file. One `.kt` file can contain several classes and top-level functions. A class from another package is added with `import`.

## 4. State and interaction (lecture 5, HW4)

UI is a function of state. You change the state, and Compose itself redraws the parts of the screen that depend on it.

### 4.1 State, composition, recomposition

- **State** is any value that changes while the app is running: the text in a field, the position of a switch, the number of the current artwork, a list of movies.
- **Composition** is the description of the UI that Compose builds by calling composable functions. The first run is called the *initial composition*.
- **Recomposition** is calling composable functions again when the state they **read** has changed. Not the whole screen is redrawn, only the functions that depend on this state.
- Recomposition starts only when **observable** state changes, that is, state created with `mutableStateOf` (or received from a `StateFlow` through `collectAsState`). An ordinary variable `var x = 0` does not trigger recomposition: Compose does not know that it changed.
- A composable can be called very often and in any order, so it must be fast and free of side effects.
- State must not be changed directly in the body of a composable: this causes an infinite recomposition loop. Change it in event handlers: `onClick`, `onValueChange`, `onCheckedChange`.

### 4.2 mutableStateOf and remember

- `mutableStateOf(x)` creates an observable `MutableState` object with the value in `.value`. Compose tracks reads and writes of `.value`.
- `remember { ... }` keeps an object in the Composition between function calls. Without it, `mutableStateOf("")` would be created again on every recomposition and the value would be reset.
- You need **both**: `mutableStateOf` tells Compose *when* to redraw, `remember` tells it *what not to lose* when redrawing.
- Without `remember`, Android Studio warns: *Creating a state object during composition without using remember*.

{{code}}

- `by` is Kotlin property delegation: we write `amountInput` instead of `amountInput.value`. It needs the imports `androidx.compose.runtime.getValue` and `setValue`.
- With `by`, the variable is declared with `var` (it is reassigned). Without `by`, write `val amountInput = remember { mutableStateOf("") }` and change `amountInput.value`: the "box" itself stays the same, only its contents change.
- `State<T>` is read-only, `MutableState<T>` is for reading and writing.

How the code evolved in HW4 (Tip Time):

1. `val amountInput = "0"`: the field always shows 0, because it is an ordinary constant.
2. `var amountInput = mutableStateOf("0")`: still 0, because the state is created again on every recomposition.
3. `var amountInput by remember { mutableStateOf("") }`: input works.

The chain on input: character → `onValueChange` → `amountInput = it` → Compose notices the change → recomposition → the field and the Tip Amount text show the new value.

### 4.3 remember and rememberSaveable

When the screen rotates or the language or theme changes, Android **recreates the Activity** (configuration change). The Composition is built from scratch, and everything `remember` was holding is lost.

| What it survives | `remember` | `rememberSaveable` | ViewModel |
| --- | --- | --- | --- |
| Recomposition | yes | yes | yes |
| Rotation, language or theme change | no | yes | yes |
| Process death (the system killed the process in the background) | no | yes | no (without `SavedStateHandle`) |
| The user fully closing the app | no | no | no |

- `rememberSaveable` saves the value in a `Bundle`. It stores simple types (`String`, `Int`, `Boolean`) and `Parcelable`; other types need their own `Saver`.
- Import: `androidx.compose.runtime.saveable.rememberSaveable`.
- `rememberScrollState()` also remembers the scroll position and keeps it on rotation.
- Only what is written to disk can survive fully closing the app: Room, DataStore, files (section 10).

### 4.4 State hoisting

**State hoisting** means moving state from a child composable to the calling (parent) one. The child becomes **stateless**: it does not store state but receives two parameters:

- `value: T` is the current value to display;
- `onValueChange: (T) -> Unit` is the event through which the child asks the parent to change the value.

{{code}}

- **Unidirectional data flow (UDF):** data goes down, events go up.
- Why: there is a single source of truth, the state is available to several composables, the component can be reused (in HW4 one `EditNumberField` serves both the amount and the percentage), and it is easy to test and to show in Preview with any values.
- Where to hoist: at least to the **lowest common parent** of all composables that read or change this state.
- Pass values and lambdas down, not the `MutableState` object itself.

|  | Stateful | Stateless |
| --- | --- | --- |
| State | stores it itself (`remember` inside) | receives it through parameters |
| Example from HW4 | `TipTimeLayout`, `ArtSpaceLayout` | `EditNumberField`, `RoundTheTipRow`, `DisplayController` |
| Reuse and tests | harder | easier |

A stateless component with an empty handler changes nothing: `Switch(checked = roundUp, onCheckedChange = {})` will not toggle until the parent updates `roundUp`.

### 4.5 TextField and the keyboard (HW4)

| Parameter | What it does |
| --- | --- |
| `value` | the text the field shows; `TextField` does **not** update itself |
| `onValueChange` | a lambda called on every input, the new text arrives in `it` |
| `label` | a caption inside the field ("Bill Amount") that moves up on input |
| `singleLine = true` | one horizontally scrollable line |
| `leadingIcon` | an icon at the start of the field |
| `keyboardOptions` | settings of the on-screen keyboard |

{{code}}

- `KeyboardType`: `Text`, `Number`, `Email`, `Password`, `Phone`, `Uri`. This is only a hint for the keyboard, not input validation: letters can still be pasted in.
- `ImeAction`: `Next` (next field), `Done` (close the keyboard), as well as `Search`, `Send`, `Go`, `Previous`, `Default`, `None`.
- `KeyboardOptions.Default.copy(...)` takes the default settings and changes only the ones you specify.
- `TextField` always works with `String`. Get a number like this: `amountInput.toDoubleOrNull() ?: 0.0`; an empty string or "12abc" gives `0.0`, and there is no exception.
- To give two fields different buttons and captions, `keyboardOptions` and `label` were made parameters of `EditNumberField`. The caption is passed as `@StringRes label: Int` and read with `stringResource(label)`.

### 4.6 Switch, calculations, formatting (HW4)

- **Switch** is a toggle: `checked` (Boolean, the current position) and `onCheckedChange` (called on tap). In Tip Time it turned on rounding the tip up.
- `kotlin.math.ceil(x)` rounds up: `ceil(1.5) = 2.0`.
- `NumberFormat.getCurrencyInstance().format(2.0)` formats an amount using the device locale: `$2.00`.
- Tip Time results: a bill of 100 and a 20% tip → `$20.00`; a bill of 10 and 15% → `$1.50`, with rounding → `$2.00`.

{{code}}

### 4.7 Art Space (HW4, project)

A gallery of three artworks with Previous and Next buttons. One state, `currentArtwork` (1–3), determines the picture, the title, the artist and the year: these values are computed from it and never get out of sync.

{{code}}

- Next goes around in a circle: 1 → 2 → 3 → 1. Previous: 1 → 3 → 2 → 1.
- A tap changes `currentArtwork` → recomposition → a new artwork on the screen. There is no need to trigger a redraw manually.
- Sections: `ArtworkWall` (a Surface with a shadow + an Image with `ContentScale.Fit`), `ArtworkDescriptor` (a Surface with the title, the artist in bold and the year), `DisplayController` (a Row with `Arrangement.SpaceBetween` and two buttons).
- The order of work on the project: static UI with empty `onClick = {}` → decide which elements change → add state → pseudocode of the logic → `when` in the handlers.
- `Surface` is a container with a background (`color`) and a shadow (`shadowElevation`).

## 10. Data storage: SQL, Room, Repository, DataStore (lecture 10, Watchlist)

### 10.1 Why store data on the device

Variables, `remember` and ViewModel live in RAM and are lost when the app is fully closed. **Persistence** means that data remains after the app is closed and restarted. To achieve this, data is written to disk.

| Method | What it is for | Example |
| --- | --- | --- |
| Room | many records of one type, search, sorting, relations | a list of movies, notes, inventory |
| DataStore | a few simple "key → value" settings | dark theme, language, list view |
| Files | documents, images, large raw data | a photo, JSON export, `note.txt` |

Choose by the shape of the data: many records → Room, a few settings → DataStore, whole documents → files.

### 10.2 SQL

**A relational database** stores data in tables. Columns are fields (name, price), rows are records. **The primary key** is the unique identifier of a row, usually `id`. Android has **SQLite** built in, a lightweight database in a single file.

{{code}}

- `WHERE` selects rows, `ORDER BY` sorts, `COUNT(*)` counts, `LIMIT` limits the number of rows.
- `UPDATE` or `DELETE` **without `WHERE`** affects **all** rows of the table.

**CRUD** is the four basic operations on data:

| Operation | SQL | Room | HTTP |
| --- | --- | --- | --- |
| Create | `INSERT` | `@Insert` | `POST` |
| Read | `SELECT` | `@Query("SELECT ...")` | `GET` |
| Update | `UPDATE` | `@Update` | `PUT` |
| Delete | `DELETE` | `@Delete` or `@Query("DELETE ...")` | `DELETE` |

### 10.3 Room

Room is a Jetpack library on top of SQLite. You write Kotlin classes and interfaces with annotations, and Room generates the code and **checks SQL queries at compile time**. The Room compiler is added through KSP: `ksp(libs.androidx.room.compiler)`.

The three parts of Room:

| Part | Annotation | What it is |
| --- | --- | --- |
| Entity | `@Entity` | class = table, object = row, property = column |
| DAO | `@Dao` | an interface with read and write operations; Room generates the implementation |
| Database | `@Database` | an abstract subclass of `RoomDatabase`: the list of tables, the version, access to the DAO |

{{code}}

- **Writes** (`insert`, `update`, `delete`) are `suspend` functions: a one-time disk operation that Room runs off the main thread.
- **Reading a list** returns a `Flow` and is not marked `suspend`: such a query itself sends a new list every time the table changes, and the screen updates automatically, so there is no need to reload the list manually after `insert`.
- An ordinary synchronous query (`fun getAll(): List<Item>`, without `suspend` and `Flow`) called on the main thread is forbidden by Room, which throws an exception.
- Parameters in `@Query` are written with a colon: `WHERE id = :id`.
- `OnConflictStrategy`: `REPLACE` replaces the existing record with the same key, `IGNORE` skips the new one, `ABORT` is an error.
- `@Update` and `@Delete` find the row by its primary key: with a wrong `id` nothing changes.
- **Database version.** If you change an Entity (add a field), you must increase `version` and write a migration (`Migration`) or add `.fallbackToDestructiveMigration()`, which deletes the old data. Otherwise the app crashes: the old schema on disk does not match the new one. During development it is enough to reinstall the app.
- `exportSchema` sets whether to save the database schema to a JSON file for version history.
- **Singleton:** a database instance is expensive to create, so there is one for the whole app. `@Volatile` makes the value immediately visible to all threads, `synchronized` prevents two threads from creating two databases at the same time.

Common Room mistakes from the lecture: working with the database on the main thread; changing an Entity but leaving `version = 1`; `@Update` or `@Delete` with a wrong `id`; several database instances instead of one.

### 10.4 Repository

**Repository** is the only place the ViewModel gets data from. The ViewModel does not know where the data comes from: Room, the network, or both at once.

{{code}}

- The interface describes "what", the class describes "how". The implementation is easy to replace: with a fake one in tests, with a version that has a cache and network in production.
- Dependencies (DAO, repositories) are created in one place, a dependency container (`AppContainer`) or the `Application` class, and passed to the constructor (dependency injection).

**The ViewModel turns the `Flow` from the repository into a `StateFlow`:**

{{code}}

- `stateIn` turns a cold `Flow` into a hot `StateFlow` with an initial value.
- `SharingStarted.WhileSubscribed(5_000)` means the flow works while there are subscribers and for 5 more seconds after the last one leaves. Screen rotation takes less than 5 seconds, so loading does not restart. With `SharingStarted.Eagerly` the flow starts immediately and works all the time.
- `combine(flowA, flowB, flowC) { a, b, c -> ... }` joins several flows into one and recomputes the result when any of them changes.

The full chain: **Entity (row) → DAO (SQL) → Database (provides the DAO) → Repository → ViewModel (`stateIn`) → Compose (`collectAsState`)**.

### 10.5 DataStore

**Preferences DataStore** is a store for small "key → value" settings. It is the modern replacement for `SharedPreferences`: it works through coroutines and `Flow` and does not block the UI. It has no SQL queries, tables or relations, and it is not suitable for thousands of records. (There is also Proto DataStore for typed objects, but the course used Preferences.)

{{code}}

- Keys are typed: `booleanPreferencesKey`, `stringPreferencesKey`, `intPreferencesKey`.
- Reading: `dataStore.data` is a `Flow<Preferences>`, followed by `map { it[KEY] ?: default }`. On the first launch the key does not exist and `it[KEY]` gives `null`, so a default value through `?:` is required (without it the type would be `Boolean?`).
- Writing: `dataStore.edit { it[KEY] = value }` is `suspend` and is called from a coroutine.
- `catch` with `emit(emptyPreferences())` keeps a file reading error from crashing the app.

### 10.6 The Application class (Watchlist)

`Application` is created once when the process starts, before any Activity, and lives as long as the process does. In Watchlist, `WatchlistApp.onCreate()` calls `LocalMovieRepository.init(this)` and `SettingsRepository.init(this)`: the database and DataStore need a `Context`, and there must be one set of repositories for the whole app. The class must be declared in the manifest: `android:name=".WatchlistApp"`. It uses the application context, not the Activity context, to avoid memory leaks.
