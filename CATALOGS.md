# Built-in reference catalogs

The app includes two editable source JSON catalogs:

- `src/data/products.json` — food products, category, baseline weight, approximate nutrition per 100 g, water for preparation, cooking flag, shelf life, tags.
- `src/data/equipment.json` — hiking equipment, category, baseline weight, quantity, personal/group classification.

The built-in catalogs are reference data. Prices are intentionally blank and weights/nutrition are estimates; verify against the exact product or equipment model.

## Add an entry

Each file is a JSON array. Add an object using the same structure and a unique `id` (`food_###` / `gear_###`). For food, `nutritionPer100g` contains `calories`, `protein`, `fat`, `carbs`.

The app's **Dictionaries** page can browse the catalogs, add an individual item to the current trip, or copy all base entries into the user's editable dictionaries. Duplicate names are skipped when adding/importing.

## Рецепты (`src/data/recipes.json`)

Предзагруженный каталог содержит 45 походных рецептов: завтраки, обеды, ужины, перекусы и напитки. Для каждого рецепта указаны базовое количество порций, время приготовления, ориентировочная калорийность, ингредиенты с граммовкой, шаги приготовления, заметки и поисковые теги. При добавлении ингредиентов к приёму пищи граммовка масштабируется относительно базовых порций и количества участников.


## Аптечка (`src/data/medical-kit.json`)

Структура записи: `id`, `name`, `category`, `unit`, `quantity`, `notes`. Каталог содержит базовые медицинские изделия и категории индивидуальных лекарств; количественные значения — пример для старта и должны быть адаптированы руководителем группы.
