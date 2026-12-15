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

## 2. Android Studio, project and build (lecture 4.1)

### 2.1 Android Studio

Android Studio is the official development environment (IDE) for Android, built on IntelliJ IDEA. It has a code editor with suggestions, an emulator, a debugger, Logcat, Preview for Compose and build tools.

A new project is created from the **Empty Activity** (Compose) template. When creating it, you set:

- **Name**: the app name that the user sees.
- **Package name**: the unique identifier of the app (for example, `com.example.tiptime`), usually a reversed domain. A phone cannot have two apps with the same package name.
- **Save location**: the project folder.
- **Minimum SDK**: the oldest version of Android the app will run on. The lower it is, the more devices are supported, but the fewer new APIs can be used without checks.

### 2.2 Project structure

| Part | What is inside |
| --- | --- |
| `manifests/AndroidManifest.xml` | the app description: activities, which screen starts first (launcher), permissions, icon, name, the `Application` class |
| `kotlin+java` (`java`) | source code, for example `MainActivity.kt` and the `ui/theme` folder with `Color.kt`, `Type.kt`, `Theme.kt` |
| `res` | resources: `drawable` (images), `mipmap` (app icons), `values` (`strings.xml`, `colors.xml`, `themes.xml`), `font` (fonts) |
| `Gradle Scripts` | build files: `build.gradle.kts` of the project and the module, `settings.gradle.kts`, `libs.versions.toml` |

Test folders: `src/test` holds local tests on the JVM, `src/androidTest` holds tests on a device or emulator (more in section 6).

### 2.3 MainActivity and the Compose entry point

{{code}}

- An Activity is one screen (or a container for screens) of the app. `ComponentActivity` is the base class for Compose.
- `onCreate` is called when the Activity is created; the interface is set up here.
- `setContent { }` is the Compose entry point: the whole UI is described inside it.
- The theme (`TipTimeTheme`) wraps the content and sets the colors, fonts and shapes.
- `enableEdgeToEdge()` stretches the app under the system bars; the content then needs insets from `safeDrawingPadding()` or `innerPadding` from `Scaffold`.

### 2.4 Gradle

Gradle is the build system: it compiles the code, packages the APK/AAB and downloads libraries (dependencies).

- The project's `build.gradle.kts` holds common settings and plugins.
- The module's `app/build.gradle.kts` holds the app settings: `applicationId`, `minSdk`, `targetSdk`, `compileSdk`, `versionCode`, `versionName`, `buildFeatures { compose = true }`, the `dependencies` block.
- `libs.versions.toml` is the version catalog: all library versions in one place, referred to in code as `libs.androidx.room.runtime`.
- `implementation(...)` adds a library, `ksp(...)` adds an annotation processor that generates code (for example, the Room compiler), `testImplementation` and `androidTestImplementation` add libraries for tests only.
- After changing Gradle files you need to press **Sync Now**, otherwise the changes are not applied.

| Parameter | Meaning |
| --- | --- |
| `minSdk` | the minimum version of Android the app works on |
| `targetSdk` | the version the app is designed for and tested on |
| `compileSdk` | the SDK version the code is compiled against |
| `versionCode` | an integer version number that grows with every release |
| `versionName` | the version for people, for example `1.0` |

### 2.5 Manifest

`AndroidManifest.xml` tells the system what the app consists of:

- `<application>` with the icon, name, theme and, if there is one, its own class `android:name=".WatchlistApp"`;
- `<activity>` with the `intent-filter` `MAIN`/`LAUNCHER`: the screen opened from the launcher;
- `<uses-permission>`: permissions, for example `android.permission.INTERNET` or `android.permission.CAMERA`.

### 2.6 Resources

- **Strings** are stored in `res/values/strings.xml`, not in code: this makes them easier to change and to translate into other languages (each language has its own `values-xx` folder).
- A numeric id is generated for every resource in the `R` class: `R.string.app_name`, `R.drawable.art1`, `R.font.cabin_bold`. The type of the id is `Int`.
- Resource file names: only lowercase Latin letters, digits and `_`. `Cabin-Bold.ttf` and `My Photo.jpg` break the build.
- Raster images (`.jpg`, `.png`, `.webp`) get blurry when enlarged. Vector ones (`.xml`, created through Vector Asset) are always sharp. An SVG cannot be put into `drawable` directly; it is imported through Vector Asset.
- A string with a parameter: `<string name="tip_amount">Tip Amount: %s</string>` and `stringResource(R.string.tip_amount, tip)`. This is positional formatting.

### 2.7 Running and debugging

- **The emulator** (AVD) is created in **Device Manager**: you choose a phone model and a system image.
- **A real phone:** Settings → About phone → tap **Build number** 7 times to unlock developer mode, then turn on **USB debugging**.
- **Logcat** shows the app's logs and errors; `Log.d("TAG", "message")` writes a message there.
- `Unresolved reference` most often means that an import or a resource with that name is missing. `Alt+Enter` offers to add the import.
- An error prevents the project from building. A warning, for example a struck-through deprecated API, does not break the build.

## 3. Jetpack Compose basics (lecture 4.2, HW5)

Jetpack Compose is a **declarative** way to build UI in Kotlin without XML. You describe *what the screen should look like* for the current data, not *how to change it* step by step. When the data changes, Compose itself redraws the parts that need it.

### 3.1 Composable functions

{{code}}

Rules:

- The function has the `@Composable` annotation in front of it.
- The name starts with a capital letter (PascalCase), like a class name.
- The function describes UI and usually returns nothing (`Unit`).
- A composable can be called only from another composable (or from `setContent`).
- `@Preview` shows the function in Android Studio without running the app. Such a function has no parameters (or all of them have default values) and is also marked `@Composable`. To get the right colors in Preview, wrap the content in the theme.
- Good practice: a composable takes a `modifier: Modifier = Modifier` parameter and passes it to its root element. This lets the caller adjust the padding and size from outside.

### 3.2 Text, Image, Icon, Button, Spacer

- **Text** shows text. Parameters: `text` (only a `String`; a number must be converted with `toString()` or a template), `fontSize`, `fontWeight`, `color`, `textAlign`, `maxLines`, `style = MaterialTheme.typography.bodyLarge`.
- **Image** (package `androidx.compose.foundation`): `Image(painter = painterResource(R.drawable.x), contentDescription = ...)`. The picture is drawn in its own colors; it is meant for photos and illustrations.
- **contentDescription** is read aloud by a screen reader (TalkBack) for blind users. For a decorative picture write `null` so that it is not read out.
- **contentScale:** `ContentScale.Crop` fills the space and crops the excess, `Fit` shows the whole picture keeping its proportions (there may be empty margins), `FillBounds` stretches it with distortion.
- **Icon** (package `material3`) is a small symbol; it is recolored with a color from the theme (`LocalContentColor`).
- **Button** is `Button(onClick = { ... }) { Text("OK") }`: `onClick` is a lambda, and the content of the button is also a composable.
- **Spacer** is an empty element of a given size between others: `Spacer(Modifier.height(16.dp))`.

### 3.3 Units of size

- **dp** (density-independent pixels) is for sizes and padding. They look the same on screens with different pixel density.
- **sp** (scale-independent pixels) is only for text size (`fontSize`, `lineHeight`, `letterSpacing`). It takes into account the font size chosen by the user in settings.

### 3.4 Layout: Column, Row, Box

| Layout | How it places children | Along the main axis | Across the main axis |
| --- | --- | --- | --- |
| `Column` | top to bottom | `verticalArrangement` | `horizontalAlignment` |
| `Row` | left to right | `horizontalArrangement` | `verticalAlignment` |
| `Box` | in layers on top of each other, the last one on top | — | `contentAlignment`, and `Modifier.align(...)` on a child |

- **Arrangement** distributes children and gaps along the main axis: `Arrangement.Center`, `SpaceBetween` (the first and last at the edges), `SpaceEvenly`, `SpaceAround`, `spacedBy(8.dp)` (a fixed gap).
- **Alignment** aligns across the axis: for `Column` it is `Alignment.Start/CenterHorizontally/End`, for `Row` it is `Alignment.Top/CenterVertically/Bottom`.
- `Column` and `Row` **do not scroll** by themselves. Scrolling needs `Modifier.verticalScroll(rememberScrollState())` or a lazy list.

### 3.5 Modifier

A Modifier is a chain of settings for an element: size, padding, background, clicks, scrolling, shape. Modifiers are applied **in order**, so the order changes the result:

{{code}}

| Modifier | What it does |
| --- | --- |
| `padding(16.dp)`, `padding(horizontal = 8.dp)` | padding around the content |
| `fillMaxWidth()` / `fillMaxSize()` | stretch to all the available width / all the space |
| `size(72.dp)`, `width()`, `height()` | an exact size |
| `sizeIn(minHeight = 72.dp)` | size limits: no smaller / no larger than |
| `weight(1f)` | a share of the free space inside a `Row` or `Column`; with weights 1f and 2f the second is twice as large |
| `background(color)` | background |
| `clip(RoundedCornerShape(8.dp))` | clip to a shape |
| `clickable { }` | react to a tap |
| `aspectRatio(1f)` | aspect ratio (1f is a square) |
| `align(Alignment.End)` | align one child inside its parent |
| `wrapContentWidth(Alignment.End)` | width that fits the content, pushed to the right |
| `verticalScroll(rememberScrollState())` | vertical scrolling of an ordinary `Column` (for example, for landscape) |
| `safeDrawingPadding()`, `statusBarsPadding()` | insets from the system bars and the camera cutout |

`weight` is available only inside `Row` and `Column`: it is an extension of their scope (`RowScope`, `ColumnScope`). An element with `weight(1f)` in a `Row` takes all the space left after the children with a fixed size.

### 3.6 Example: a card from HW5

{{code}}

The text on the left stretches over all the free space, a 72×72 dp picture with 8 dp rounded corners is on the right, there is 16 dp between them, and the card is at least 72 dp tall and has a 2 dp shadow.

### 3.7 Where things are (imports)

| What | Package |
| --- | --- |
| `Text`, `Button`, `Card`, `Icon`, `Scaffold`, `MaterialTheme` | `androidx.compose.material3` |
| `Image` | `androidx.compose.foundation` |
| `Row`, `Column`, `Box`, `Spacer`, `padding`, `size` | `androidx.compose.foundation.layout` |
| `LazyColumn`, `items` | `androidx.compose.foundation.lazy` |
| `LazyVerticalGrid`, `GridCells` | `androidx.compose.foundation.lazy.grid` |
| `stringResource`, `painterResource` | `androidx.compose.ui.res` |
| `dp`, `sp` | `androidx.compose.ui.unit` |
| `@StringRes`, `@DrawableRes` | `androidx.annotation` |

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

## 5. Lists, grids, Material 3 and themes (lecture 6, HW5)

### 5.1 Column versus LazyColumn

|  | `Column` | `LazyColumn` |
| --- | --- | --- |
| What it creates | all children at once | only the visible items (and a few in reserve) |
| Scrolling | not built in | built in |
| When to use | a few fixed elements: a form, a card | a long or growing list, data from the network or a database |

`LazyColumn` is the counterpart of `RecyclerView` from old Android. `LazyRow` is the same thing horizontally.

{{code}}

- `items(list) { item -> }` works only inside Lazy containers. The order in the list = the order on the screen.
- `key` helps Compose tell items apart when the list changes (insertion, deletion).
- `contentPadding` is the padding of the content inside the scrollable area (the list still takes the whole screen). `Modifier.padding` is the padding around the whole list; it makes the list itself smaller.

### 5.2 Grids: LazyVerticalGrid (HW5, Courses)

{{code}}

- `columns` is a required parameter; without it there is a compile error.
- `GridCells.Fixed(2)` gives exactly 2 columns on any screen; the width is divided equally between the columns.
- `GridCells.Adaptive(150.dp)` gives as many columns as fit when each is at least 150 dp wide; a wide screen has more columns.
- Items are filled from left to right, then the next row starts: 14 topics in 2 columns give 7 rows.
- The grid is lazy and scrolls by itself.

### 5.3 The data model and the data source (HW5)

The "data → screen" chain in HW5:

1. **The model** (`data class Topic` / `Hero`) describes the fields of one item.
2. **Resources** (`strings.xml`, `res/drawable`) store the texts and pictures; the model holds only their ids.
3. **The data source** (`object DataSource` / `HeroesRepository`) holds a ready `listOf(...)`.
4. **The lazy list** (`LazyVerticalGrid` / `LazyColumn`) goes through it with `items`.
5. **The card** (`TopicCard` / `HeroListItem`) turns an id into text and a picture with `stringResource` and `painterResource`.
6. **The theme** (`MaterialTheme`) gives the cards their colors, fonts and shapes.

{{code}}

- `@StringRes` and `@DrawableRes` are hints for Lint: this `Int` must be the id of a string or a picture. If you pass the wrong resource, Lint warns you. They do not change the type.
- `R.string.x` is a number (`Int`), while `stringResource(R.string.x)` is a string (`String`). `stringResource` is called only inside a composable and takes the translation for the phone's language.
- `Text(topic.availableCourses)` does not compile: `Text` expects a `String`. You need `topic.availableCourses.toString()` or `"${topic.availableCourses}"`.

### 5.4 Material Design 3

Material 3 is Google's design system: ready-made colors, typography, shapes and components (package `androidx.compose.material3`; the old library is `material`).

- **Card** is a card with a background, rounded corners and a shadow; it can be clickable. By default it takes the shape `MaterialTheme.shapes.medium`. Shadow: `elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)`. The content of a `Card` is a `ColumnScope`: elements inside go in a column, and to put them in a row you add a `Row`.
- **Scaffold** is a screen frame with the slots `topBar`, `bottomBar`, `floatingActionButton`, `snackbarHost`. It passes `innerPadding` to the content, and you must apply it (for example, in the list's `contentPadding`), otherwise the first item hides under the top bar. Code without it builds and runs: this is a layout mistake, not a compile error.
- **TopAppBar** has the title on the left, **CenterAlignedTopAppBar** has it in the center. They are marked as experimental, so the annotation `@OptIn(ExperimentalMaterial3Api::class)` is needed.
- A slot is a parameter of type `@Composable () -> Unit` whose content is passed by the caller.

{{code}}

### 5.5 Theme: colors, fonts, shapes (HW5, Superheroes)

`MaterialTheme` stores three things and gives them to all nested composables: `colorScheme`, `typography`, `shapes`. Access them like this: `MaterialTheme.colorScheme.primary`, `MaterialTheme.typography.titleMedium`, `MaterialTheme.shapes.small`. Take colors from the theme, not `Color.Blue`: then the theme changes in one place and dark mode works automatically.

**Colors by role:**

| Role | Meaning |
| --- | --- |
| `primary` / `onPrimary` | the main color / the color of text and icons on top of it |
| `secondary`, `tertiary` | additional accents |
| `background` | screen background |
| `surface` | background of cards, bars, dialogs |
| `error` | the color of errors |

Schemes are built with `lightColorScheme(...)` and `darkColorScheme(...)` in `Color.kt`/`Theme.kt`.

{{code}}

- `isSystemInDarkTheme()` returns `true` if the dark theme is on in the phone. It works on any version of Android.
- **Dynamic color** means app colors taken from the phone's wallpaper; it exists only since Android 12 (`VERSION_CODES.S`). In Superheroes it is turned off (`dynamicColor = false`). The `when` branches are checked in order, so on Android 12+ with dynamic color on it takes priority over `DarkColors`. The dark theme works without dynamic color too.
- `content: @Composable () -> Unit` is where the whole app is passed.

**Typography:** five groups of styles, `display`, `headline`, `title`, `body`, `label`, in the sizes `Large`, `Medium`, `Small` (for example, `displaySmall`, `bodyLarge`). `TextStyle` sets `fontFamily`, `fontWeight`, `fontSize`, `lineHeight`, `letterSpacing`.

{{code}}

Fonts are stored in `res/font` and accessed through `R.font.xxx`.

**Shapes:**

{{code}}

**Edge-to-edge:** the app is drawn over the whole screen under transparent system bars. `SideEffect` is used to change something outside Compose (for example, the status bar color); the struck-through `statusBarColor` is a deprecated API, which is a warning, not an error.

## 6. Automated testing (HW4)

Automated tests are faster and more reliable than manual checks. Most importantly, they catch old code broken by new changes (regression).

### 6.1 Two kinds of tests

|  | Local test | Instrumentation test |
| --- | --- | --- |
| Folder | `app/src/test` | `app/src/androidTest` |
| Where it runs | on the computer, on the JVM, without an emulator | on an emulator or phone |
| What it checks | logic: functions, classes, ViewModel | UI and user interaction |
| Speed | fast | slower: a separate test APK is built |
| Example from HW4 | `TipCalculatorTests.calculateTip_20PercentNoRoundup` | `TipUITests.calculate_20_percent_tip` |

### 6.2 Local test

{{code}}

- `@Test` marks a function as a JUnit test.
- `assertEquals(expected, actual)`: the test passes if the values are equal. The order matters: **the expected value first**, then the actual one; otherwise the error message is mixed up.
- The expected value is formatted with the same `NumberFormat` so that the test does not depend on the device locale.
- The test name describes the scenario and the expected result: `calculateTip_20PercentNoRoundup`.
- So that a test in another file can see the `calculateTip` function, its visibility was changed from `private` to `internal` (visible inside the module). The `@VisibleForTesting` annotation **does not change** visibility; it only marks that the function is open for tests.
- To run it, use the green arrow next to the class or function; the result is "1 passed".

### 6.3 Instrumentation (UI) test

{{code}}

| API | Purpose |
| --- | --- |
| `@get:Rule val composeTestRule = createComposeRule()` | a rule that gives the test access to the Compose UI |
| `setContent { }` | show UI inside the test |
| `onNodeWithText("Bill Amount")` | find an element (node) by its text |
| `performTextInput("10")` | type text like a user |
| `performClick()` | tap an element |
| `assertExists("...")` | check that the element is on the screen; the string is the message shown on failure |

`createComposeRule` is used only in UI tests in `androidTest`; local tests do not have it.

## 7. Lifecycle, architecture, ViewModel (lecture 7)

Screen logic is moved out of the composable into a ViewModel: it survives screen rotation and gives the UI a ready state.

### 7.1 The Activity lifecycle

| Method | When it is called | What is usually done |
| --- | --- | --- |
| `onCreate()` | the Activity is created | set up the UI (`setContent`), initialize |
| `onStart()` | becomes visible |  |
| `onResume()` | in the foreground, the user can interact | start the camera, animations |
| `onPause()` | loses focus, partly covered (for example, by a dialog) | stop what should not work without focus |
| `onStop()` | no longer visible (minimized, another app opened) | release heavy resources, save data |
| `onDestroy()` | is destroyed (closed or configuration change) | final cleanup |

- Screen rotation: `onPause → onStop → onDestroy → onCreate → onStart → onResume`. The Activity is fully recreated, so everything stored only in it or in `remember` is lost.
- Home pressed: `onPause → onStop`. Returned: `onRestart → onStart → onResume`.
- Closed with Back or from the recent apps list: `onPause → onStop → onDestroy`.
- **Configuration change** is a change in the device configuration: rotation, a change of language, dark theme or window size.
- **Process death** means the system kills the process of a minimized app when memory runs low. On return the app is created again, and only what was saved in a `Bundle` (`rememberSaveable`, `SavedStateHandle`) and on disk is restored.

### 7.2 Layers and MVVM

The recommended Android architecture divides the app into layers:

- **UI layer**: composables (draw and report user actions) and ViewModel (holds the screen state and logic).
- **Data layer**: Repository and data sources: the network (Retrofit), the database (Room), settings (DataStore), files.

MVVM stands for Model–View–ViewModel:

| Layer | What it does | Example |
| --- | --- | --- |
| Model | data and business rules, work with sources | `Movie`, `LocalMovieRepository`, Room, Retrofit |
| View | draws the state and passes events | `CatalogScreen`, `DetailScreen` |
| ViewModel | holds the UI state, handles events, calls the Repository | `CatalogViewModel` |

Dependency rules: the View knows the ViewModel, the ViewModel knows the Repository, the Repository knows the data sources. Not the other way round. The View does not access the Model directly. The ViewModel does not keep references to composables, the Activity or its `Context`: the Activity is recreated while the ViewModel lives longer, and such a reference causes a memory leak.

**Unidirectional data flow** at the architecture level: state goes from the ViewModel to the View, events (taps) go from the View to the ViewModel. It is the same principle as in state hoisting (section 4.4), only with the ViewModel at the top.

### 7.3 ViewModel

- A class that extends `androidx.lifecycle.ViewModel`.
- It survives a configuration change (rotation), but not fully closing the app and not process death (without `SavedStateHandle`).
- `viewModelScope` is the coroutine scope of the ViewModel; all coroutines started in it are cancelled when the ViewModel is destroyed (`onCleared`).
- In a composable you get it with `viewModel()`: the same ViewModel is returned after rotation. Creating it with `remember { MyViewModel() }` is wrong: it will not survive rotation.
- If the ViewModel needs parameters (for example, a Repository), it is created with `ViewModelProvider.Factory` (`viewModelFactory { initializer { ... } }`).

### 7.4 UI state and StateFlow

**UI state** is everything needed to draw the screen, gathered in one `data class`.

{{code}}

- `StateFlow` is a flow that **always holds the current value** (`.value`), requires an initial value and immediately gives the latest value to a new subscriber.
- `MutableStateFlow` can be changed, `StateFlow` is read-only. Only the ViewModel changes the private field `_uiState`, and `uiState` is exposed through `asStateFlow()`, so the screen cannot change the state bypassing the ViewModel.
- `update { it.copy(...) }` safely changes the value based on the previous one.
- `collectAsState()` turns a `StateFlow` into Compose `State`, and the screen is redrawn on every new value. Without it the screen does not update. `collectAsStateWithLifecycle()` also stops collecting values when the app is in the background.
- Loading states are convenient to describe with a `sealed interface` (`Loading`, `Success(data)`, `Error`), then `when` on the screen must handle all options.

Common mistakes: changing state directly from a composable, forgetting `private` on `_uiState`, keeping a `MutableStateFlow` public, creating a ViewModel with `remember`, storing the Activity `Context` in a ViewModel.

## 8. Navigation and adaptive UI (lecture 8)

### 8.1 Key concepts of Navigation Compose

| Concept | What it is |
| --- | --- |
| `NavController` | an object that stores the current screen and the history and switches screens (`navigate`, `popBackStack`, `navigateUp`); created with `rememberNavController()`, one per navigation graph |
| `NavHost` | a composable container that shows the current screen; it lists all routes and the starting one (`startDestination`) |
| Route | a string address of a screen: `"catalog"`, `"detail/{movieId}"` |
| `composable(route) { }` | the description of the screen for a route inside `NavHost` |
| `navArgument` + `NavType` | a route argument and its type (`IntType`, `StringType`, `BoolType`) |
| Back stack | a stack of open screens: `navigate` puts a screen on top, Back removes the top one |

### 8.2 An example with an argument

{{code}}

- The argument name in the curly braces of the route must exactly match the name in `navArgument`.
- The argument is passed right in the route string: `navigate("detail/5")`. The call `navigate("detail")` without an argument finds no route, and the app crashes.
- Pass only simple data, usually an id. The detail screen itself gets the up-to-date object from the repository; this is how it is done in Watchlist.
- `popBackStack()` removes the top screen and returns to the previous one. The variant `popBackStack("catalog", inclusive = false)` returns to the specified screen, removing everything above it.
- `navigateUp()` navigates "up" the hierarchy and is usually attached to the arrow in the top bar.
- When navigating you can clear part of the stack: `navigate("home") { popUpTo("login") { inclusive = true } }`; after logging in, the Back button does not return to the login screen.
- It is convenient to keep route names in an `enum class` or `object` to avoid typos in strings.
- It is better to pass lambdas (`onMovieClick`, `onBack`) to a screen rather than the `NavController`: then it does not depend on navigation and is easier to test.

### 8.3 Top and bottom bars

- The top bar (`TopAppBar`) usually shows the name of the current screen and a Back arrow if it is possible to go back (`navController.previousBackStackEntry != null`).
- The current route is read with `navController.currentBackStackEntryAsState()`.
- The bottom bar (`NavigationBar` with `NavigationBarItem`) switches between sections of the app on a narrow screen.

### 8.4 Adaptive layouts

The same app must look good on a phone, a tablet, a foldable device and in landscape orientation. To achieve this, the layout is chosen by the **window size class**, a category of window width, not by the device type.

| Window width size class | Width | Typical devices | What to show (list–detail) | Navigation |
| --- | --- | --- | --- | --- |
| Compact | < 600 dp | a phone in portrait | the list; the detail on a separate screen | bottom bar |
| Medium | 600–840 dp | a tablet in portrait, an unfolded foldable | the list and the detail side by side | navigation rail at the side |
| Expanded | > 840 dp | a tablet in landscape, desktop | the list and the detail side by side | navigation drawer |

{{code}}

- The **list–detail** layout: on a narrow screen the list and the details are separate screens, on a wide one they are side by side.
- Rotating or unfolding a foldable phone changes the size class: it is the same app with a different layout, and the state is kept in the ViewModel and is not lost.
- On large screens `LazyVerticalGrid` with `GridCells.Adaptive` is convenient, as it adds columns by itself.
- Layouts are checked with Preview using different `widthDp` values and on tablet and foldable emulators.

## 9. Coroutines and working with the internet (lecture 9, Watchlist)

### 9.1 Why coroutines are needed

**The main thread** (UI thread) draws the interface and handles taps. If you keep it busy with long work (network, disk, heavy calculations), the app freezes, and after a few seconds the system shows an **ANR** (Application Not Responding) dialog. Android forbids network requests on the main thread altogether: `NetworkOnMainThreadException`.

**A coroutine** is work that can be paused and resumed later without blocking the thread. It is much lighter than a thread: thousands of coroutines can run on a few threads. A coroutine is not a separate process and not a separate thread.

### 9.2 Key concepts

| Concept | Meaning |
| --- | --- |
| `suspend fun` | a function that can pause without blocking the thread; called only from a coroutine or another `suspend` function |
| `delay(1000)` | pauses the coroutine for 1 s while the thread is free (unlike `Thread.sleep`) |
| `launch { }` | starts a coroutine without a result ("fire and forget"), returns a `Job` |
| `async { } / await()` | starts a coroutine with a result (`Deferred`), `await()` waits for it |
| `runBlocking { }` | blocks the current thread until the end of the block; for `main` and tests, not for UI |
| `CoroutineScope` | the scope in which coroutines live: `viewModelScope`, `lifecycleScope`, `rememberCoroutineScope()` |
| `Dispatcher` | which threads the coroutine runs on |
| `withContext(Dispatchers.IO) { }` | temporarily moves the work to another dispatcher and returns the result |

| Dispatcher | What it is for |
| --- | --- |
| `Dispatchers.Main` | UI: updating state, working with the screen |
| `Dispatchers.IO` | network, files, database |
| `Dispatchers.Default` | heavy calculations: sorting, parsing large data |

There are no separate "Network" or "Database" dispatchers: both the network and the database work on `IO`.

{{code}}

**Structured concurrency:** coroutines live inside a scope; cancelling the scope cancels all child coroutines, and the parent waits for its children to finish. `viewModelScope` is cancelled when the ViewModel is cleared, so the requests of a screen that is gone do not hang in memory.

### 9.3 HTTP, REST, JSON

The client (the app) sends a request to a server URL, and the server responds with data and a status code.

| HTTP method | Action | CRUD |
| --- | --- | --- |
| `GET` | get data | Read |
| `POST` | create a record | Create |
| `PUT` | change a record | Update |
| `DELETE` | delete a record | Delete |

| Codes | Meaning | Examples |
| --- | --- | --- |
| 2xx | success | 200 OK, 201 Created |
| 4xx | request error (the client is at fault) | 400 Bad Request, 401 Unauthorized, 404 Not Found |
| 5xx | server error | 500 Internal Server Error |

- **REST** is an API style in which each kind of data has its own address (endpoint), and the action is set by the HTTP method: `GET /movie/popular`, `GET /movie/5`.
- **Base URL** is the common part of the address (`https://api.themoviedb.org/3/`), to which the endpoint path is added.
- **JSON** is a text data format: `{ }` is an object, `[ ]` is an array, `"key": value`. Example: `{"id": 1, "title": "Dune", "genres": ["Sci-Fi"]}`.

### 9.4 Retrofit

Retrofit is a library that turns a Kotlin interface with annotations into HTTP requests. The OkHttp HTTP client works underneath it. JSON is parsed by a converter: kotlinx.serialization (the lecture, Mars Photos) or Gson (Watchlist).

What you need to work with the network:

1. A permission in the manifest: `<uses-permission android:name="android.permission.INTERNET" />` (a normal one, the user is not asked for it).
2. The Retrofit and converter dependencies in Gradle, and Sync.
3. A call in a coroutine (a `suspend` method) and error handling.

{{code}}

- `object` + `by lazy` gives one service instance for the app, created on first access.
- A Retrofit method must be `suspend` (or return `Call<T>`), otherwise Retrofit cannot create the call. With `suspend` the request runs in a coroutine and does not block the main thread.

| Retrofit annotation | Meaning | Example |
| --- | --- | --- |
| `@GET("path")`, `@POST`, `@PUT`, `@DELETE` | the HTTP method and path | `@GET("movie/popular")` |
| `@Path("id")` | a substitution in the path | `@GET("movie/{id}")` + `@Path("id") id: Int` → `movie/5` |
| `@Query("api_key")` | a parameter after `?` | `?api_key=abc` |
| `@Body` | the request body (for POST/PUT), the object is turned into JSON | `@POST("movies") suspend fun add(@Body m: MovieDto)` |

`getMovie(5, "abc")` with `@GET("movie/{id}")`, `@Path("id")` and `@Query("api_key")` gives the address `.../movie/5?api_key=abc`.

The `@Query` annotation exists both in Retrofit (a URL parameter) and in Room (an SQL query); these are different annotations from different libraries.

### 9.5 Parsing JSON and DTO

{{code}}

- `@SerialName` (kotlinx) and `@SerializedName` (Gson) link a JSON key to a property with a different name: `img_src` → `imgSrc`.
- **DTO** (Data Transfer Object) is a class that mirrors the structure of the API response. It is then turned into the app's model (`toMovie()`). Why: the API format can change independently of the model the UI uses.
- Fields that may be missing from the response are made nullable (`String?`).

### 9.6 Loading states and errors

{{code}}

- Watchlist used four states: `Loading`, `Success`, `Error`, `Empty`, and the error screen had a Retry button.
- No internet is an `IOException` (for example, `UnknownHostException`). A response with a 4xx or 5xx code is an `HttpException`, which is caught separately.
- The result of the repository can be wrapped in `Result<T>`: `Result.success(list)` or `Result.failure(e)`.

### 9.7 Loading images: Coil

{{code}}

- `AsyncImage` from the Coil library itself downloads the picture from a URL in the background, decodes it and caches it.
- `placeholder` is shown while loading, `error` is shown if it failed.
- `https://` is required: Android blocks ordinary `http://` by default.
- The same `INTERNET` permission is needed.

### 9.8 Secret keys (Watchlist)

An API key (for example, for TMDB) is not written in the code, so that it does not end up in an open repository. It is put into `local.properties` (a file in `.gitignore`), and during the build Gradle moves it into the `BuildConfig` class: `BuildConfig.TMDB_API_KEY`. `HttpLoggingInterceptor` from OkHttp prints requests and responses to Logcat for debugging.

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

## 11. Background work, advanced Compose, device features (lecture 11)

The main distinction of the lecture: work tied to a screen is a coroutine; work that must be guaranteed to finish even after the app is closed is WorkManager.

### 11.1 Coroutines: cancellation and errors

- `launch` returns a `Job`; `job.cancel()` cancels the coroutine, `job.join()` waits for it to finish.
- Cancellation is cooperative: the coroutine stops at suspension points (`delay`, other `suspend` calls) with a `CancellationException`. The `finally` block runs on cancellation too.
- Cancelling the parent scope cancels all child coroutines (structured concurrency).
- `CancellationException` must not be "swallowed". It is a subclass of `Exception`, so `catch (e: Exception)` catches it too and breaks cancellation. The right way is to rethrow it in a separate `catch` that stands **before** the general one:

{{code}}

### 11.2 Flow

**Flow** is an asynchronous stream of values over time.

{{code}}

- `emit` sends a value, `collect` subscribes and receives them (it is a `suspend` function).
- The operators `map`, `filter`, `combine`, `catch`, `onEach` create new flows.

|  | Flow | StateFlow |
| --- | --- | --- |
| Type | **cold**: does nothing without `collect`, each subscriber starts it again | **hot**: lives independently of subscribers |
| Initial value | not needed | required |
| Current value | none | always there, `.value` |
| New subscriber | receives everything from the beginning | immediately receives the latest value |
| Where it is used | Room queries, `DataStore.data` | UI state in a ViewModel |

A `Flow` is turned into a `StateFlow` with `stateIn`. In Compose they are collected with `collectAsState()` or `collectAsStateWithLifecycle()`; the second one stops collecting values when the app is in the background and saves resources.

### 11.3 WorkManager

WorkManager is a library for deferred but **guaranteed** background work: data synchronization, uploading files to a server, backup, reminders. The task runs even if the user closes the app or restarts the phone.

| Concept | What it is |
| --- | --- |
| `Worker` / `CoroutineWorker` | a class with the work itself in `doWork()`, returns `Result.success()`, `Result.failure()` or `Result.retry()` |
| `WorkRequest` | a request to run the work: `OneTimeWorkRequest` (once) or `PeriodicWorkRequest` (repeats, **at least 15 minutes apart**) |
| `Constraints` | launch conditions: there is a network, the phone is charging, the battery is not low |
| `WorkManager.enqueue()` | put the task in the queue |
| Chain | `beginWith(a).then(b).enqueue()`: tasks in order |
| `Data` (`workDataOf`) | input and output data of the task |
| `getWorkInfoByIdFlow(id)` | observing the status: ENQUEUED, RUNNING, SUCCEEDED, FAILED |

{{code}}

| Situation | What to use |
| --- | --- |
| Load data for an open screen | a coroutine in `viewModelScope` |
| Send files to a server even if the app is closed | WorkManager |
| Synchronize once an hour when Wi-Fi is available | `PeriodicWorkRequest` + `Constraints` |

### 11.4 Side effects in Compose

**A side effect** is a change to something outside the composable: starting a network request, showing a Snackbar, subscribing to a sensor, writing to a log. It must not be done directly in the body of the function: a composable is called unpredictably often.

| Tool | When to use |
| --- | --- |
| `LaunchedEffect(key)` | start a coroutine when the composable appears on the screen; restarts when `key` changes, cancelled when it leaves the screen |
| `rememberCoroutineScope()` | start a coroutine from an event, for example in `onClick` (show a Snackbar, scroll a list) |
| `DisposableEffect(key)` | subscribe to something and unsubscribe in `onDispose { }` (listeners, sensors) |
| `SideEffect` | run code after every successful recomposition (for example, pass the status bar color) |

{{code}}

### 11.5 Reusable composables and animations

- A good component is small, stateless, with a `modifier: Modifier = Modifier` parameter and with a `@Preview`.
- **Slot API:** a parameter `content: @Composable () -> Unit` whose content is set by the caller. `Button`, `Card` and `Scaffold` are built this way.
- `animate*AsState` (`animateColorAsState`, `animateDpAsState`, `animateFloatAsState`) smoothly animates a value when it changes.
- `AnimatedVisibility(visible)` animates appearing and disappearing.
- `AnimatedContent`, `Crossfade` animate a change of content.
- `Modifier.animateContentSize()` smoothly changes the size (for example, when a card expands).
- `derivedStateOf { }` is state computed from other state. It is useful when the source value changes often but the result rarely: for example, show a "To top" button when `listState.firstVisibleItemIndex > 0`. Recomposition happens only when the result changes.

### 11.6 Permissions

- **Normal** ones, for example `INTERNET`, are only declared in the manifest and granted at installation.
- **Dangerous** ones are the camera, microphone, location, contacts. They are declared in the manifest **and** requested from the user at run time, at the moment the feature is needed. The app must also work correctly if the user refuses.

{{code}}

`rememberLauncherForActivityResult` launches a system window (a permission request, choosing a file, the camera) and receives the result in a lambda.

### 11.7 Camera: CameraX

CameraX is a Jetpack library for working with the camera. Its features are described as **use cases**:

- `Preview`: showing the camera image on the screen;
- `ImageCapture`: taking photos;
- `ImageAnalysis`: analyzing frames (recognizing QR codes, faces);
- `VideoCapture`: recording video.

Use cases are bound to the lifecycle with `cameraProvider.bindToLifecycle(...)`, and the camera turns on and off together with the screen by itself. The `CAMERA` permission is needed. In Compose the camera preview is shown with a `PreviewView` inside an `AndroidView` (inserting a classic View into Compose).

### 11.8 Files

- **Internal storage** is the app's private folder, available only to it; no permission is needed. `context.filesDir` is for permanent files, `context.cacheDir` is for temporary ones that the system may delete. Reading and writing: `openFileOutput("note.txt", MODE_PRIVATE)`, `openFileInput("note.txt")`. The files are deleted together with the app.
- **Shared files** (photos, documents for other apps) go through `MediaStore` or the system file picker.
- **Storage Access Framework (SAF)** is a system dialog in which the user chooses a file or a place to save it. The app does not need storage permissions: it gets access only to the chosen file.

| SAF term | Meaning |
| --- | --- |
| `Uri` | the address of a file in the system (not a path in a folder) |
| `ContentResolver` | reads and writes by `Uri`: `openInputStream`, `openOutputStream` |
| `ActivityResultContracts.CreateDocument` | the "where to save the file" dialog |
| `ActivityResultContracts.OpenDocument` | the "which file to open" dialog |
| `use { }` | closes the stream automatically, even on an error |

### 11.9 Firebase

Firebase is a set of Google cloud services for apps:

| Service | What it is for |
| --- | --- |
| Authentication | sign-in with email, Google and other accounts |
| Cloud Firestore | a cloud NoSQL database: **documents** in **collections**, real-time synchronization |
| Cloud Storage | storing files (photos, videos) |
| Crashlytics | crash reports |
| Cloud Messaging (FCM) | push notifications |

To connect it: create a project in the Firebase console, add the Android app to it by package name, download `google-services.json` into the `app` folder, add the `google-services` Gradle plugin and the libraries of the services you need.

## 12. The Watchlist project: how it all fits together

Watchlist is a team app for keeping track of movies. It has a catalog of popular movies from TMDB, a detail screen, the lists "Want to watch", "Watched" and "Favorites", adding your own movies, a dark theme, and export and import of the list as JSON. It brings together almost all the topics of the course.

### 12.1 Stages

| Week | What was done | Topics |
| --- | --- | --- |
| Week 12 | architecture, catalog, details, adding, lists, navigation | MVVM, ViewModel, StateFlow, Compose, Navigation Compose, `movieId` as an argument |
| Week 13, Requirement 8 | loading movies from the internet | Retrofit, Gson, DTO, coroutines, the Loading / Success / Error / Empty states, Retry, Coil |
| Week 13, Requirement 9 | saving data on the device | Room (Entity, DAO, Database, CRUD, Flow), DataStore (dark theme), the Application class |
| Week 14, Requirement 10 | an advanced feature: files | Storage Access Framework, JSON export and import, `Dispatchers.IO` |
| Week 14, Requirement 11 | the final stage | integration, README, GitHub, project defense |

Division of work: Imangali did Room, DataStore, all ViewModels and screen states; Ulas did the Compose screens, components, Coil, Settings; Yertay did navigation, Retrofit and the API, export and import.

### 12.2 Architecture and the data path

**Retrofit (TMDB) or Room → Repository → ViewModel (StateFlow) → Compose screen.** A button tap goes up (screen → ViewModel → Repository → database), and new data comes back down through `Flow`.

| MVVM layer | Classes in the project |
| --- | --- |
| Model | `Movie`, `LocalMovieRepository`, `RemoteMovieRepository`, `SettingsRepository`, `BackupRepository` |
| ViewModel | `CatalogViewModel`, `DetailViewModel`, `SettingsViewModel` and others |
| View | `CatalogScreen`, `DetailScreen`, the screens for lists, adding and settings |

Routes: `catalog`, `detail/{movieId}`, `add`, `lists`, `settings`. Only `movieId` is passed to the detail screen, not the whole `Movie` object.

### 12.3 Network (Requirement 8)

How a request to TMDB works:

1. `CatalogViewModel.loadMovies()` in `viewModelScope.launch` sets `isLoading = true`.
2. It calls the `suspend` function `RemoteMovieRepository.getPopularMovies()`.
3. The repository calls `TmdbApi` (Retrofit) and gets JSON, Gson makes a DTO from it, then `toMovie()` turns the DTO into the model.
4. The result is returned as `Result.success(list)` or `Result.failure(e)`.
5. The ViewModel clears `isLoading` and stores the list or the error, `uiState` changes, and the screen is redrawn.

{{code}}

The state of the catalog screen is assembled from three flows:

{{code}}

`combine` recomputes the state on every change and chooses the option by priority: loading → error → empty → success. The initial value is `Loading`. The screen chooses what to show:

{{code}}

Posters are loaded with `AsyncImage(model = movie.posterUrl, ...)`. The TMDB key is in `local.properties` and is read through `BuildConfig`. Without internet Retrofit throws `UnknownHostException`; it is caught and the Error state with a Retry button is shown.

### 12.4 Local data (Requirement 9)

| From the lecture (Inventory) | In Watchlist |
| --- | --- |
| `Item` | `SavedMovieEntity` (the `saved_movies` table) |
| `ItemDao` | `MovieDao` |
| `InventoryDatabase` | `AppDatabase` (the `watchlist.db` file) |
| `ItemsRepository` | `LocalMovieRepository` |

- TMDB movies have a positive `id`, the user's own movies have a negative one, so that the ids do not clash.
- A movie is put into Room only if it is the user's own, a favorite, in the "Want to watch" list or watched.
- A flag is changed with `copy()`: `movie.copy(isFavorite = true)` creates a new object, the original does not change.
- Lists use collection operations: `movies.filter { it.isWatched }.map { it.title }`. The extension function `List<Movie>.withSavedState(...)` marks in the catalog which movies are already saved.
- The dark theme is stored in DataStore under the key `dark_theme`; its `StateFlow` is created with `SharingStarted.Eagerly` so that the theme is known right at startup.
- The repositories are initialized in `WatchlistApp` (section 10.6).

### 12.5 Export and import (Requirement 10)

The export path: button → `exportLauncher.launch("watchlist_backup.json")` (the `CreateDocument` contract) → system dialog → the received `Uri` → `viewModel.exportTo(...)` → `BackupRepository` → the Snackbar "Exported N movies".

{{code}}

- If `openOutputStream` returns `null`, Elvis calls `error(...)`, the exception goes to the ViewModel, and the user sees "Export failed".
- Import is the reverse path: `OpenDocument` → `openInputStream` → `gson.fromJson` → a filter for damaged records → `insertAll` into Room → `Flow` updates the screen by itself.
- The fields of the backup DTO are nullable, so a foreign or damaged file does not crash the app.
- Gson: `toJson` turns an object into a JSON string, `fromJson` turns a string into an object.
- The `WRITE_EXTERNAL_STORAGE` permission is not needed: SAF gives access only to the chosen file.

### 12.6 Other options for Requirement 10

The team chose files, but it could have taken: WorkManager (reliable background tasks: `Worker`, `WorkRequest`, `Constraints`), CameraX (taking photos, the `CAMERA` permission) or Firebase (Authentication, Firestore, Storage, the `google-services.json` file). More about them in section 11.

### 12.7 What to use when (course summary)

| Task | Tool |
| --- | --- |
| State inside one composable | `remember { mutableStateOf() }` |
| The same, but surviving rotation | `rememberSaveable` |
| Screen state and logic | ViewModel + `StateFlow` |
| Data from the internet | Retrofit + `suspend` + Repository |
| A picture from a link | Coil `AsyncImage` |
| Many records on the device | Room |
| One setting (theme, language) | DataStore |
| A file chosen by the user | SAF (`CreateDocument`, `OpenDocument`) |
| A heavy operation without freezing the UI | a coroutine + `Dispatchers.IO` / `Default` |
| Merge several flows | `combine` |
| `Flow` → `StateFlow` | `stateIn` |
| A coroutine when the screen appears | `LaunchedEffect` |
| A coroutine from `onClick` | `rememberCoroutineScope` |
| Guaranteed background work | WorkManager |
| Taking photos | CameraX |
| Sign-in, a cloud database | Firebase Authentication, Firestore |
| A long list / grid | `LazyColumn` / `LazyVerticalGrid` |
| Different layouts for phone and tablet | window size class |

## 13. Git and teamwork tools

In the labs each task was saved as a separate commit (HW1: 10 commits, HW2: 7, HW5: a commit per step, for example `hw5 grid items`, `hw5 superhero cards`), and the team kept the Watchlist project in a shared repository on GitHub.

| Term / command | Meaning |
| --- | --- |
| Repository | storage for the project files and the whole history of changes |
| Commit | one saved step with a message |
| `git add` | prepare changes for a commit (staging) |
| `git commit -m "сообщение"` | record a commit |
| Branch | a separate line of work; `git checkout -b name` creates a branch and switches to it |
| `git push` | send commits to GitHub |
| `git pull` | take changes from GitHub and merge them into your branch (fetch + merge) |
| `git fetch` | only download what is new, without changing the working files |
| `git merge` | merge another branch into the current one |
| Pull Request | a request on GitHub to merge a branch into `main`; it is reviewed and discussed |
| Merge conflict | the same lines were changed in two branches; Git puts the markers `<<<<<<<`, `=======`, `>>>>>>>`, and **a person** decides what to keep; it happens on merge or pull |
| `.gitignore` | a list of files that do not go into Git: `local.properties`, `build/`, `.gradle/` |

Secrets (API keys, passwords) are never put into a repository: even a deleted file stays in the commit history.

### Android Studio tools used in the course

| Tool | What it is for |
| --- | --- |
| Emulator / Device Manager | virtual devices for running the app |
| Logcat | the app's logs and errors, the text of exceptions on a crash |
| Preview | viewing a composable without running the app |
| Debugger | breakpoints, step-by-step execution, variable values |
| Gradle Sync | apply changes in build files |
| Lint | warnings about likely mistakes (a wrong resource type, hard-coded text) |
| Vector Asset | importing vector icons and SVG into `drawable` |
| Version Control | built-in work with Git: commits, branches, resolving conflicts |
