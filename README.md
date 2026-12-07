# Изоляция темы админских компонентов в Storybook

Пакет для технического ревью: три файла виджета `TestEmailWidget` и фрагмент декоратора темы. Это не запускаемое демо: в пакете нет конфигурации Storybook, общей таблицы стилей админки и обработчика CMS.

## Граница зависимостей

Если story из `src/components/admin/` импортирует декоратор из корневой `.storybook/`, она зависит от оснастки уровня репозитория. Декоратор, в свою очередь, импортирует `src/styles/payloadAdmin.scss`: цепочка выходит из `src` и возвращается в него. Это пересечение границы ответственности, а не доказательство циклического импорта. В проверенном изменении декоратор добавили сразу в `src/components/admin/.storybook/`; прежний импорт из корневой `.storybook/` не найден.

## Как устроен импорт

`TestEmailWidget.stories.tsx` импортирует `WithAdminTheme` из `@/components/admin/.storybook/adminTheme`, где `@/` указывает на `src/`. Story регистрирует декоратор в своём массиве `decorators`. Декоратор загружает стили Payload и `@/styles/payloadAdmin.scss?inline`. Зависимость от декоратора остаётся внутри админской части `src`, а общие стили подключаются без импорта корневой конфигурации Storybook.

## Файлы

- [Внешний вид виджета](TestEmailWidget.svg) — статичная иллюстрация начального состояния в светлой теме, не скриншот. Цвета и размеры поля взяты из стилей Payload, оформление неактивной кнопки — из переопределений проекта.
- [Компонент](src/components/admin/TestEmailWidget/TestEmailWidget.tsx), [stories](src/components/admin/TestEmailWidget/TestEmailWidget.stories.tsx) и [SCSS-модуль](src/components/admin/TestEmailWidget/TestEmailWidget.module.scss) из `src/components/admin/TestEmailWidget/`. В TSX заменён только внутренний путь CMS. Stories и SCSS скопированы без изменений. Обе stories подставляют функцию `submit` и не обращаются к CMS.
- [Фрагмент декоратора](src/components/admin/.storybook/adminTheme.fragment.tsx) из `src/components/admin/.storybook/adminTheme.tsx`. Убран один проектный `data-*` маркер.
- [Выдержки из документации](documentation-excerpts.md): контекст из архитектуры, правило загрузки темы из спецификации и требование к размещению декоратора из задачи.
