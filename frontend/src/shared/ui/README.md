# VSCMS UI components

Import from `src/shared/ui`. Components inherit light or dark semantic tokens. Use a real button for an action and a React Router link for navigation. Keep visible labels for form fields and provide an accessible label for icon-only buttons. The `/design-system` development route provides interactive examples.

| Component | Props and use |
|---|---|
| Button | `variant` (primary, teal, outline, secondary, danger, ghost), `size` (sm, md, lg, icon), `icon`, `isLoading`, `disabled`, native button props. |
| IconButton | `label` and `icon`, with other Button props. |
| Input | `label`, `error`, `helperText`, optional `icon` and `endIcon`, `onEndIconClick`, `endIconLabel`, `containerClassName`, native input props. |
| Select | `label`, `error`, `helperText`, `options` as `{ value, label, disabled? }` or native option children, native select props. |
| Textarea | `label`, `error`, `helperText`, `maxLength`, `value`, `rows`, native textarea props. |
| Combobox | `label`, `options`, `value`, `onChange(value)`, `placeholder`, `disabled`. Use for filtering a fixed option list. |
| Checkbox / Switch | `label` or accessible name plus native input props. Use Switch for an immediate on/off preference. |
| Badge | `variant`, `size`, `icon`, children. |
| StatusPill / StatusBadge | `status` from the workflow or billing API. Shows text alongside a colored marker. |
| Card | `variant`, `hoverEffect`, `as`, children and DOM props. |
| StatCard | `title`, `value`, `subtitle`, `icon`, `trend`, `trendType`, `color`, optional `sparkline`. |
| Modal / Drawer | `isOpen`, `onClose`, `title`, `subtitle`, `testId`, children, `maxWidth` or `width`. Native dialog handles modal focus and Escape. |
| ConfirmModal | Modal state plus `onConfirm`, `message`, `confirmText`, `cancelText`, `isDanger`, `isLoading`. |
| Tabs | `tabs` as `{ id, label, icon?, count?, disabled?, panelId? }`, `activeTab`, `onChange`, `label`, `variant`. Arrow keys, Home, and End move between enabled tabs. |
| Tooltip | `label` and a single focusable child. |
| Dropdown | `label`, optional `triggerContent` or `icon`, `items` as `{ label, to?, onSelect?, disabled? }`. |
| DataTable | `columns` with `header`, `accessor`, `id?`, `sortable?`, and `cell?(row)`. Pass `data`, `keyField`, `searchable`, `pageSize`, `label`, optional `loading`, `error`, `onRetry`, `selected` Set and `onSelect`, or toolbar `actions`. |
| Pagination | `page`, `total`, `onChange(page)`, optional `label`. |
| Skeleton / CardSkeleton / TableSkeleton | Optional `className` or table `rows` and `cols`. Add a nearby live status when skeletons represent an asynchronous request. |
| EmptyState | `title`, `description`, optional `icon`, `onAction`, and `actionLabel`. |
| ErrorState | `title`, `description`, optional `onRetry`. |
| Stepper | `steps` with `id?` and `title` or `label`, one-based `currentStep`, optional `onStepClick` for completed steps. |
| Timeline | `events` with `Status`, `Timestamp`, `Changed_By_Name`, and `Note`. |
| Avatar | `name`, optional `src`, `size` (sm or md). |
| PageHeader | `title`, `description`, optional `heading`, `testId`, and action children. |
| Breadcrumbs | `items` with `label` and optional `to`. Only the final item represents the current page. |
| Accordion / Carousel | `items` for disclosures or testimonials. Carousel accepts `autoPlayInterval`. |
| FileDropzone | `files`, `onChange` or `onFilesChange`, `maxFiles`, `maxSizeMB`. |
| NumberPlate | `registrationNumber` or `plateNumber`, `size`, optional `className`. |
| ThemeToggle | Optional `className`. Toggles the effective theme and persists the manual preference. |
| CommandPalette | Optional role-aware shell integration. Open using Ctrl/Cmd+K. |
| Squiggle / Sparkle / DottedLine / DottedGrid | Decorative motifs. Use sparingly and keep them out of the accessibility tree. |
| Toast | Use `react-hot-toast` with the app-level Toaster. Success is announced politely and error uses an alert. |
