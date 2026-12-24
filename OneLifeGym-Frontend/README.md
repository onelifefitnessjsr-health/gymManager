# One Life Gym – Frontend

React 19 + Vite + Tailwind + React Query.

## Run

```
npm install
npm run dev      # http://localhost:5173
npm run build
```

`npm run dev` uses the private `.env.example` with Node 20.19+ or 22.12+. Set `VITE_API_BASE_URL` to the local backend URL without a trailing slash. Reserve `.env` for production builds. Never commit either file or put secrets in browser settings.

## One Life Gym configuration

The development landing page links to `/admin-signup` and `/dashboardpanel`. With local first-admin setup enabled on the backend, create one test account, then sign in. Production excludes the admin signup and signup verification screens and temporary links. Use the backend's `npm run create-admin` command for initial production setup. Owners sign in at `/dashboardpanel` and use **Forgot password?** there for email recovery.

- Edit `src/config/gym.config.js` for public identity, search metadata, the contact number, map, media, programs, gallery and non-membership extras. The same public identity appears in the member portal and workout guide. Set `googleAnalyticsId` only after the gym provides its own property.
- Store client-owned assets under `public/one-life/`. The landing page uses local videos and fonts. Keep the music attribution when using the soundtrack.
- The five public paths `/about`, `/programs`, `/gallery`, `/membership` and `/contact` open sections of the same landing page. The membership buttons preselect a public plan in the contact form. The visitor reviews the message in WhatsApp. The form does not store a member or collect payment.
- Admins sign in at `/dashboardpanel` and open **Plans** at `/admin/plans`. The catalog starts empty. Create an active plan before onboarding. Check public visibility to offer it on the website and at `/user-register`. A paused or archived plan stays in history. Restore returns an archived plan to paused status.
- The same sign-in serves managers at `/manager/dashboard`. Managers can add a new member, review, edit and approve pending registrations, and view limited expiry cards. Only admins can renew or edit memberships, set discounts and registration fees, and change transaction dates.
- Public registration remains open with the member portal disabled. To re-enable member sign-in, set `VITE_MEMBER_PORTAL_ENABLED=true` in the frontend and `MEMBER_PORTAL_ENABLED=true` in the backend. Both settings default to off.
- Walk-in onboarding, approvals and renewals require a payment method and record one full payment. Registration can request a public plan. Staff assign an active plan on approval. Existing subscriptions keep the terms saved at assignment.
- In Member Details → Subscriptions → Add / Renew, admins can pick a custom date or start the day after the current subscription expires. For members without an active subscription, the date picker defaults to today. If a renewal already occupies the following day, the form suggests the first day after the latest booking.
- Keep deployment settings in each app's environment file. Set `VITE_API_BASE_URL` to the matching API and run `npm run lint` and `npm run build` before release. The Vite plugin fills the metadata and generates the sitemap.
- `src/config/subscriptions.config.js` contains history filters only. The catalog comes from `src/api/plans.js`.

## Folder structure

```
src/
├── main.jsx                  application entry point
├── App.jsx                   providers and routes
├── app/
│   ├── router.jsx            page routes and redirects
│   ├── providers.jsx         React Query, session, router and notifications
│   ├── context/              UserContext.jsx and useUser.js
│   └── layouts/              AdminLayout and UserLayout
├── pages/
│   ├── Dashboard/
│   │   ├── Dashboard.jsx     assembles navigation, subscriptions and members
│   │   ├── components/       UI used only on the dashboard
│   │   └── hooks/            useDashboardData.js
│   ├── Analytics/
│   │   ├── Analytics.jsx
│   │   └── components/       period selector, payments, member counts and transactions
│   └── ...                   one folder per screen
├── components/               UI used across screens, including routing guards
├── api/                      shared HTTP client and endpoint functions
├── config/                   gym, API and subscription settings
├── utils/                    dates, subscription display and workout guide
└── styles/                   global CSS
```

### Adding or changing a screen

- Both authenticated staff areas use `src/styles/staff.css`, imported by `AdminLayout`. Use its white surfaces, `staff-primary`, `staff-secondary` and `staff-danger` buttons, and `staff-summary` or `staff-highlight` cards inside `.staff-shell`. Set `data-tone` to `blue`, `mint`, `violet` or `sky` for patterned cards. The public site and sign-in screens have independent styles.
- Use `staff-page-title` on staff page headings, `staff-page-count` for a compact label with the value in `strong`, and `staff-page-control` for header buttons and filters. Primary actions use blue. Both dashboards keep their own headings and override the primary colors in `src/pages/Dashboard/Dashboard.css`.
- Start at `src/app/router.jsx` to find the screen used by a URL. For example, `/admin/finance` renders `src/pages/Analytics/Analytics.jsx`. Multiple URLs can render the same screen.
- Each screen has a matching `<PageName>.jsx` entry and a private `components/` folder. Add `hooks/` for page-specific data and effects, and `utils/` for private helpers. Create these folders only when needed.
- Compose the screen from small, named sections. Keep state and handlers near the component that uses them. For example, the dashboard's `SubscriptionOverview` controls both status cards and the list dialog.
- Use relative imports within a page and `@/` for shared dependencies. Put common helpers in `src/utils/`. Both workout guide pages use the catalog and metadata hook in `src/utils/workoutGuide/`.
- Put UI used on multiple screens under `src/components/`, grouped by purpose. Dashboard and All Members both import `@/components/members/MembersTable`. The dashboard's recent members section stays in `src/pages/Dashboard/components/RecentMembers.jsx`. Never import another page's private components.

### Shared UI kit (`src/components/ui`)

Use these instead of copying markup:

| Component | Use it for |
| --- | --- |
| `Modal` (+ `ModalFooter`, `ModalFrame`) | centred white admin dialog with title and × close. Props: `title`, `onClose`, `closeDisabled`, `closeOnBackdrop`, `widthClassName` |
| `SheetModal` | dialog that slides up on phones. Props: `title`, `subtitle`, `onClose`, `maxWidthClassName`, `maxHeightClassName`, `titleClassName`, `zIndexClassName` |
| `Button` | `variant="primary"` (black) or `"secondary"` (grey) |
| `FormField`, `Input`, `Select` | labelled form controls inside admin modals |
| `SheetField` + `SHEET_INPUT_CLASS` (`SheetForm.jsx`) | label + rounded input used in the sheet forms (Add Member, Add Subscription) |
| `PageHeader` (+ `PAGE_HEADER_SELECT_CLASS`) | staff page title and filter styling. Analytics uses its own header with a compact mobile filter. |
| `Spinner`, `CardSkeleton`, `TableSkeleton` | loading states |

Shared authentication controls and forms live in `src/components/auth/`, including `AuthCard`, `AuthCardFooter`, `AuthField` and `AuthSubmitButton`.

### Talking to the backend

- Set `VITE_API_BASE_URL` in the environment. `src/config/api.config.js` supplies the local fallback. The Axios client in `src/api/client.js` handles credentials, asset URLs and cancellation detection.
- Define endpoint functions in the matching module below. Import those functions in hooks and components. Return the response body and preserve Axios errors so callers can handle them.

| File | Endpoints |
| --- | --- |
| `src/api/auth.js` | admin + member login, OTP, password reset, register, logout |
| `src/api/members.js` | members list/search, single member, add/update, birthdays |
| `src/api/subscriptions.js` | member subscriptions CRUD, expired, expiring soon |
| `src/api/approvals.js` | pending approvals, approve, reject |
| `src/api/finance.js` | finance data |
| `src/api/memberPortal.js` | member's own profile and subscriptions |
| `src/api/gym.js` | update gym name |

## Analytics

Only admins can access `/admin/finance`. Dashboard and Analytics share the current month through `useFinanceSummary` in `src/api/finance.js`. Summaries and individual transaction pages stay fresh for one minute. Only Dashboard polls. The period selector changes the financial figures, payment ranking and transactions. Mobile rows expand to show member ID and description.

Analytics and Birthdays share `useMemberOverview` in `src/api/members.js` for five minutes. Gender, preferred gym time and age cover all approved members regardless of the financial period. Invalidate the relevant query keys after edits. Sign-in and sign-out clear the cache.

## Expenses

Admins can open Expenses from the dashboard menu or visit `/admin/expenses`. Choose a month, then add an expense or select a row to edit or delete it. Name, date and a positive rupee amount are required. Description is optional. Export Excel downloads the full selected month in Date, Name, Description, Amount order. The admin dashboard shows active members, net earnings, the top plan by revenue and current-month subscription purchases including renewals. Managers cannot access these figures.

## Invoice history

Open Analytics → View invoices as an admin. Search all issue dates by exact invoice number or member ID. Invoices appear as cards on phones and tablets, with aligned columns on desktop. Use View / Print to open the browser PDF viewer or the download button next to it to save the file. Archived and changed records show their original paid terms. WhatsApp actions require enabled backend settings, a matching mobile and confirmed consent. Check the provider dashboard before resending because another charge may apply.

## Staff sign-in

Managers see six recently added members and can open the full Expired and Expiring Soon lists. These dashboard rows and details are read-only and show only name, photo and subscription information.

Use Trainer Login or /dashboardpanel. Admins can use their email or username. In the admin dashboard menu choose Create Manager, enter the manager’s name and email, then set and confirm a password. No email is sent. Log out before switching accounts. Managers use their email and password on the same login page and go to /manager/dashboard. Member sign-in remains separately controlled.
