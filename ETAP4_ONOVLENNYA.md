# Етап 4 — аналітика компетенцій та експорт PDF / Excel

## Що додано

- Новий екран **«Аналітика і графіки»** для кожного вже збереженого аналізу.
- Порівняння TOPSIS (C, вище — краще) і VIKOR (Q, нижче — краще) на графіку та в таблиці рейтингів.
- Інтерактивний радар компетенцій з перемикачами студентів. Дані нормалізуються за заданою в знімку шкалою критеріїв; для витратних критеріїв («час») напрям обернений. Це **не** заміна математичних результатів TOPSIS/VIKOR.
- Друкований **«Звіт викладача»**: методика, рейтинги, AHP-ваги, висновки, рекомендації.
- Кнопка **«Завантажити PDF»**: звіт зі збережених результатів, таблицею, графіком і рекомендаціями.
- Кнопка **«Завантажити Excel»**: аркуші «Підсумок», «Критерії та ваги», «Вхідні оцінки», «Нормовані значення», «Рекомендації»; на підсумку дві діаграми.
- Жодних змін моделей БД, всі попередні `AnalysisRun` і `Assessment` залишаються без змін.

## Оновлення з етапу 3 на Windows

**Увага.** Використовуй архів `kompetentsii_etap4_update.zip`, а не `full.zip`: він не містить `db.sqlite3`, `manage.py` або файлів міграції. Збережи свої локальні дані!

1. Зупини сервер Django комбінацією **Ctrl+C** у терміналі VS Code.
2. Помісти `kompetentsii_etap4_update.zip` у кореневу папку `competency_mvp`, де `manage.py`.
3. Відкрий PowerShell у цій папці й виконай:

```powershell
Copy-Item .\db.sqlite3 .\db_before_etap4.sqlite3
Copy-Item .\assessment\migrations .\migrations_before_etap4 -Recurse -Force
Expand-Archive -Path .\kompetentsii_etap4_update.zip -DestinationPath .\etap4_update -Force
robocopy .\etap4_update . /E /NFL /NDL /NJH /NJS /NP
```

*Після `robocopy` код завершення 1–7 може означати успішне копіювання — це нормально. Не копіюй `etap4_update` повторно вручну всередину іншої вкладеної папки `competency_mvp`.*

4. Установи додаткові бібліотеки, потрібні для PDF та Excel, і виконай перевірки:

```powershell
.venv\Scripts\python.exe -m pip install -r requirements.txt
.venv\Scripts\python.exe manage.py check
.venv\Scripts\python.exe manage.py migrate
.venv\Scripts\python.exe -m unittest -v math_tests stage3_logic_tests stage4_logic_tests
.venv\Scripts\python.exe manage.py test assessment
.venv\Scripts\python.exe manage.py runserver
```

> Міграції даних для етапу 4 **не потрібні**: нових моделей немає. `migrate` можна повторити для звірки поточного стану.

5. Відкрий `http://127.0.0.1:8000/` → «Збережені аналізи» → **«Графіки»** або «Результат» → **«Аналітика і графіки»**.
6. На сторінці перевір перемикачі студентів на радарі, таблицю порівняння місць, PDF і Excel. **Повторно вводити оцінки не потрібно.**

## Примітки

- PDF використовує стандартний системний шрифт `Arial` у Windows (або `DejaVu Sans` у Linux), шрифти в архів не включені.
- Графіки у браузері працюють **офлайн**: не потрібно завантажувати Chart.js з інтернету.
- Формування Excel та PDF використовує збережені знімки `source_snapshot` і `result_snapshot`, **не** поточні оцінки після редагування.
- Дані кожного викладача захищено перевіркою власника на сервері; для демонстрації використовуй умовні дані студентів.
- Excel-запис вимикає автоматичне трактування імен студентів як формул або URL.

## Зауваження про тестування

Автономні тести Python пройшли під час підготовки архіву. Інтеграційні тести Django потрібно додатково виконати на комп'ютері зі встановленим Django, оскільки у середовищі збирання Django відсутній. Якщо у тестах з'являться помилки — скопіюй текст термінала для аналізу.

## Встановлення повного проєкту в нову порожню папку

Архів `kompetentsii_etap4_full.zip` містить код проєкту (папка `competency_mvp`), але **не містить** твоїх локальних даних та `.venv`. Для нового окремого запуску:

```powershell
py -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
.venv\Scripts\python.exe manage.py makemigrations assessment
.venv\Scripts\python.exe manage.py migrate
.venv\Scripts\python.exe manage.py createsuperuser
.venv\Scripts\python.exe manage.py runserver
```
