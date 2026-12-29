# Typography

The entire interface uses SF Pro where available and falls back to the device's system font.

# Login UI

The app is a frontend-only React SPA using TanStack Router, shadcn/ui, and existing light/dark tokens in `src/index.css`.

The `/login` page uses the blank auth layout, a compact bordered surface, existing typography, and Hugeicons. No decorative assets or new tokens are needed. The old authentication demos at `/pages/auth/*` have been removed and now show the existing 404 page.

The form validates on blur and submit. For this UI preview, usernames use 3–20 letters, numbers, or underscores and start with a letter. Passwords use 8–128 characters and cannot contain only spaces. Password values are never trimmed. These provisional constraints must match the backend when authentication is added.

Submit shows a preview notice without sending or storing credentials.

## Password recovery preview

`/forgot-password` has three steps: email, a six-box verification code, and new/confirm password. The public preview code is `123456`; it is displayed on the verification step. No email is sent, no account is checked, and no password is saved. Completion clears the form and explicitly confirms that no password changed. Real recovery requires server verification before enabling any password update.

The page matches the login surface, typography, spacing, and light/dark tokens to keep account screens consistent. A single bordered surface groups the task; the primary button identifies the next action. A vertical three-step stepper sits left of the form on wide screens and switches to a compact horizontal stepper above the form below `xl`. The stepper shows progress only; its steps do not navigate. The verification step uses a six-slot animated OTP input. The new-password field has a show/hide toggle and a live strength meter with a four-rule checklist. Existing error icons identify validation failures. Motion is limited to input feedback and respects reduced motion. Design direction: calm inventory administration, energy 1 / rhythm 1 / motion 1.

Validation runs on blur and submit, then updates touched fields as users type. Passwords use 12–128 characters and must include upper and lowercase letters, a number, and a symbol. They preserve spaces exactly, reject repeated characters and a small common-password list, and cannot equal the email. These are provisional UI rules, not production authentication controls. All state stays in component memory and resets on reload.

## Dashboard preview

`/dashboard` uses the Borderline tokens from `ai-workflow/09-DESIGN-TOKENS.md`, defined once in `src/index.css` under `.borderline`. The light palette is the default. The dark palette applies under `.dark`. All cards, including KPI and table cards, use a solid #FFFFFF background, a 1px #E6E8EA inset outline, and the Tailwind `shadow-xs` shadow in light mode. The chart tooltip retains both borders. Cards and tooltips share the same radius token. Stock movement badges use the Borderline chip style. The page heading uses `text-3xl`. Dark mode uses a #161616 page, solid #1e1e1e cards and tables, and #2c2c2c table row dividers. Dark cards use the same 1px vertical offset and 2px blur with 25% black. Chart tooltips retain their gradient. The body and header use #FFFFFF in light mode and #161616 in dark mode. The sidebar matches cards in dark mode and uses #F9F9F9 in light mode. Active and hovered navigation links use font weight 600. In light mode, they use a #FFFFFF background, a 1px #E6E8EA outline, and shadow-xs.

Visible tables across the admin panels and demos use the rounded surface, inset line, plain headers, and compact rows from Recent stock movements. In light mode, table and card rows use #F0F0F0 dividers. KPI cards keep their #E0E0E0 header divider. Chart gridlines keep their own colors. Dark mode tables use #2C2C2C row dividers. Wide data tables scroll within their panel. Table action menus use a 44px button with a 20px horizontal three-dot icon. Closing an action dialog restores focus to its trigger when the row still exists. Panel toolbars follow Products with 44px controls, search icons, labeled filters, and right-aligned Add actions on desktop. Search fields, filters, Reset, and Add buttons keep a static shadow-xs on focus. Fields use a focus border and buttons use a solid keyboard outline.

KPI cards use the same Borderline surfaces and trend colors on Dashboard, Reports, Products, Categories, Sales, Purchase Orders, and Suppliers. KPI cards keep icons beside titles with font weight 600 and 10px vertical padding. In light mode, the title area uses #F5F5F5 above a white content area. A rounded divider with a subtle theme-specific shadow separates the header from the values and chart. The card has a single outer outline. All KPI sparklines use a gradient fill below the trend line and fade their line and gradient fill at the left and right edges with the same 15% edge fade as Total Revenue. Standard mock trends use 24 daily points ending today. The date beside the value follows the selected point. Monthly trends show month-end dates for past months and today for the latest point. The badge shows change across the series. Hover or keyboard scrubbing moves a gradient crosshair with a quick spring and updates cards in the same visible row. Leaving the chart restores the latest value.

## Apple-style corners

Cards, buttons, images, popups, and interactive hover/active highlights use Apple-style squircle corners through the `corner-squircle` utility and matching CSS rules. Pills, circles, badges, inputs, and form controls keep plain rounding. Cards, table cards, KPI cards, modal/dialog form cards, and buttons use a 22px squircle radius across all panels to visually match the 12px rounded search field; KPI inner surfaces use 21px.

## Reports preview

Total Revenue uses the Stock levels card header and sits to its left on large screens. The total, comparison badge, and `vs` text sit on the left of a row aligned to the chart plot area, with the month selector on the right. The month selector switches the ₱20,000 / ₱19,000 mock revenue summary total and comparison badge, independent of the sales summary; the badge shows the total for the other month. The chart always compares two lines, `This month` and `Last month`, showing each day's total revenue for elapsed Manila calendar days aligned by day of month, capped at month-end. The tooltip shows each day's peso total for both months, or `No data` when the shorter month has no matching day, and the peso y-axis fits the daily values. The 1.1-second spring reveal respects reduced motion.

Stock levels follows the KPI card layout: the outer header shows BoxesIcon with the title, and the inner panel's top row places the stacked current units on hand on the left and the Day / Week / Month selector on the right, followed by the chart. It is 300px wide on large screens and keeps the same height across Day, Week and Month because the top row reserves two lines and the axis reserves two label lines. Every period uses the same bar width and 3px gaps, set by the 30-day density (about 6px at the 300px card width). Day fills the plot; Week and Month center their compact bar groups, with the baseline and axis labels trimmed to the first and last bars, across the last 30 days, six months of Monday–Sunday weeks or 12 months in Manila. The first week starts at the six-month cutoff. Earlier snapshots are illustrative and use the last day of each period. The latest matches the catalogue.

Popular Product ranks the five best-selling products by units sold across all seed sales. The horizontal Bklit chart shows product names and the all-dates count in the tooltip. It uses the Reports card style and fills the space below Stock levels down to the bottom of Total Revenue on large screens. On smaller screens the three charts stack.

Average Order Value and Average Sales sit below these charts in equal-width, equal-height cards that stack on smaller screens. Both use Total Revenue’s mock amounts and compare matching days this month and last month in Manila. Average Order Value groups two rounded bars per day and divides daily revenue by simulated order counts based on the Studio sample. Its month summary divides total revenue by total orders. Average Sales uses the Total Revenue line design and divides cumulative revenue by elapsed calendar days at each point. Both charts show pesos and respect reduced motion.

## Products preview

`/products` displays 12 static fruit products inside the admin shell. Search matches names and categories, ignoring case and surrounding spaces. Fruit, category, price, and stock headers sort the table; fruit starts ascending. Stock badges derive from quantity and reorder level. Clearing search keeps filters and sorting and focuses the search field. Separate Category and Status dropdowns beside search apply immediately. The Price button opens inclusive price-per-kg limits; applying or resetting price preserves category and status. Invalid price ranges show an error. Reset price preserves search; Clear all in the empty state resets both. The Actions column after Status edits or removes products in memory. No backend, persistence, or pagination is included.

The visual direction is a restrained inventory list using existing tokens, table primitives, and badges. Search, filters, Reset, and Add Products sit inside the table card above the scrollable table. Price (USD per kg), Kg (total weight), and Stock (mock item count) are separate columns. Stock status uses item counts and reorder counts; item counts are illustrative, not calculated from weight. Search uses a focus border without a glow. All seven columns remain visible through the table's horizontal scroll wrapper. Existing light and dark themes apply.

The toolbar Reset button clears search and all filters, preserves sorting, and focuses search. Product status badges use 6px corners, green for In stock, orange for Low stock, and the existing destructive style for Out of stock. Text labels retain the status meaning in both themes.

Borderline cards above the filters show fruit product count, total stock units, and separate counts for In stock, Low stock, and Out of stock. The cards summarize the full Products catalogue and update when products are added, edited, or removed.


Add Products opens a responsive three-step dialog (Details, Stock & price, Review) using the existing theme and components. React Hook Form and Zod validate required fields and case-insensitive SKU uniqueness. Text fields use a borderless resting style with visible focus and error borders. Numeric fields filter input: price accepts digits only, weight accepts up to two decimals, and quantity and reorder level accept whole numbers. Products and drafts stay in memory: closing resets the draft, successful additions update the filtered/sorted table and show a toast, and refresh restores the 12 mock rows. Active filters can hide a new product. A real backend must revalidate every field and enforce SKU uniqueness.

## Categories preview

`/categories` mirrors the restrained Products list with existing tokens, thin borders, and border-only input focus. Seven mock categories support name/description search, name/product-count sorting, and in-memory add, edit, and confirmed removal. Names use 2-40 characters and case-insensitive uniqueness; optional descriptions allow 120 characters. Counts derive from the original fruit products and are illustrative. Products are unchanged. Nothing persists; reload restores the seed rows.

The Status column displays Active or Inactive badges using the existing Users status style. Add and edit forms include a status choice. Existing and new categories start Active, and edits preserve the selected status. Status stays in component memory and resets on reload.

Four Borderline cards above search show total categories, Active categories, Inactive categories, and total products, with Hugeicons matching the Products summary. They summarize all current categories and update after add, edit, or removal. Total products sums the table's existing per-category product counts, including inactive categories. Search does not change the summary.

## Sales preview

`/sales` shows six seed sales, SO-2026-111 through SO-2026-116. Search matches reference, product, SKU, and recorded-by name. Date and total sort; All dates, Today, Last 7 days, and Last 30 days use Asia/Manila dates. A two-step form records immutable sales with name, SKU, and price snapshots. Totals derive from lines. `SalesSchema.ts` validates quantities and re-checks stock before deducting from a local product copy. Seed history is not replayed against stock. Products and dashboard data remain separate.

Preview assumption: catalogue `pricePerKg` is treated as the per-item PHP price on sale lines. Nothing persists; reload restores sales and stock. There is no authentication or server validation. A backend must atomically validate and deduct stock. All matching rows render without pagination.

Design direction: calm inventory administration, energy 1 / rhythm 1 / motion 1.

## Suppliers preview

`/suppliers` shows seven mock suppliers with search across all contact fields, digit-only phone search, and name/contact sorting. Add, edit, and confirmed removal use component memory; reload restores the seed rows. Names and contacts use 2?60 characters, phones require at least seven digits within 20 characters, emails allow 254 characters, and addresses use 5?160 characters. Names are unique ignoring case and surrounding spaces. No backend, persistence, or pagination is included.

The page follows the restrained Categories layout with existing tokens and border-only input focus. The page heading uses `text-xl`, matching Sales / Stock-Out, and unsupported typed or pasted characters are rejected with field feedback. Server validation and Admin-manages/Staff-views permissions remain future work.

Supplier cards use six monthly supplier counts and daily points this month for rolling 30-day active suppliers, deliveries received, and cumulative purchases. Counts compare with last month-end. Deliveries and purchases compare with the same elapsed days last month. Preview deliveries are mock data linked to supplier IDs, independent of purchase orders and search.

## Purchase orders preview

`/purchase-orders` uses four seed orders with Draft, Ordered, Received, and Cancelled statuses. Search matches reference and supplier; all data columns sort. Clear all resets search, status, and the default newest-order-date sorting. All matching rows render without pagination.

Add and edit use existing supplier and product seed catalogues, independently of edits on other pages. Each order requires at least one unique product, whole-number quantities from 1 to 1,000,000, and PHP unit costs from 0.01 to 1,000,000 with at most two decimals. Costs are entered independently of catalogue sale prices. Totals use integer centavos. Dates are Asia/Manila calendar dates in YYYY-MM-DD format; expected dates cannot precede order dates. New references use the current Manila year and a sequence that is not reused after removal during the mounted session.

The visual direction is a restrained inventory list using the existing Borderline tokens, table primitives, Hugeicons, and badges. Page headings use `text-xl`, matching Sales / Stock-Out; responsive forms use borderless resting fields with visible focus and error borders. No new dependencies or shared page restyling are needed.

This is a frontend-only mock preview. State stays in component memory and resets on reload or page remount. There is no backend, persistence, pagination, or authentication. Received changes status only and never updates stock. Server validation, permissions, and atomic stock updates remain future work. No network loading state is simulated; submitting disables Save order while validation runs, errors remain beside fields, and successful saves and removals show a toast.
