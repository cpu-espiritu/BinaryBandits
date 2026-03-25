# Test Plan

## Overview

This document describes the Unit and Integration testing methods for the Bandit Map prototype. Automated tests are run using two frameworks:

- Vitest (with jsdom) for unit tests and component-level integration tests
- Playwright for end-to-end integration tests in real browsers

### Running the tests

```bash
# Unit tests (Vitest)
npm run test

# Integration / end-to-end tests (Playwright)
npx playwright test
```

## Unit Tests

Unit tests validate individual functions and components in isolation. All unit tests are located in `tests/unit/` and run with Vitest.

### 1. Form Validation (`tests/unit/formValidation.test.js`) — 16 tests

Tests the validation logic used by the report submission and authentication forms.

| #   | Test                                               | Expected Result | Status |
| --- | -------------------------------------------------- | --------------- | ------ |
| 1   | Valid description and feature returns true         | `true`          | Pass   |
| 2   | Empty description returns false                    | `false`         | Pass   |
| 3   | Whitespace-only description returns false          | `false`         | Pass   |
| 4   | Null description returns false                     | `false`         | Pass   |
| 5   | Missing feature ID returns false                   | `false`         | Pass   |
| 6   | Both description and feature missing returns false | `false`         | Pass   |
| 7   | Valid email returns true                           | `true`          | Pass   |
| 8   | University email returns true                      | `true`          | Pass   |
| 9   | Email missing `@` returns false                    | `false`         | Pass   |
| 10  | Email missing domain returns false                 | `false`         | Pass   |
| 11  | Empty email returns false                          | `false`         | Pass   |
| 12  | Password of 6 characters returns true              | `true`          | Pass   |
| 13  | Long password returns true                         | `true`          | Pass   |
| 14  | Password under 6 characters returns false          | `false`         | Pass   |
| 15  | Empty password returns false                       | `false`         | Pass   |
| 16  | Null password returns false                        | `false`         | Pass   |

### 2. Status Normalisation (`tests/unit/normaliseStatus.test.js`) — 12 tests

Tests the function that normalises raw status strings from the database into consistent values (`operational`, `under_repair`, `inaccessible`).

| #   | Test                   | Input               | Expected Result  | Status |
| --- | ---------------------- | ------------------- | ---------------- | ------ |
| 1   | Standard: operational  | `"operational"`     | `"operational"`  | Pass   |
| 2   | Standard: under_repair | `"under_repair"`    | `"under_repair"` | Pass   |
| 3   | Standard: inaccessible | `"inaccessible"`    | `"inaccessible"` | Pass   |
| 4   | Alias: underrepair     | `"underrepair"`     | `"under_repair"` | Pass   |
| 5   | Alias: not_accessible  | `"not_accessible"`  | `"inaccessible"` | Pass   |
| 6   | Alias: accessible      | `"accessible"`      | `"operational"`  | Pass   |
| 7   | Edge: empty string     | `""`                | `"operational"`  | Pass   |
| 8   | Edge: null             | `null`              | `"operational"`  | Pass   |
| 9   | Edge: undefined        | `undefined`         | `"operational"`  | Pass   |
| 10  | Case insensitive       | `"OPERATIONAL"`     | `"operational"`  | Pass   |
| 11  | Whitespace trimming    | `"  operational  "` | `"operational"`  | Pass   |
| 12  | Spaces within value    | `"under repair"`    | `"under_repair"` | Pass   |

### 3. Location Status Aggregation (`tests/unit/getLocationStatus.test.js`) — 9 tests

Tests the logic that determines a location's overall status from its features. The worst status takes priority: `inaccessible` > `under_repair` > `operational`.

| #   | Test                            | Features                                    | Expected Result  | Status |
| --- | ------------------------------- | ------------------------------------------- | ---------------- | ------ |
| 1   | No features                     | `[]`                                        | `"operational"`  | Pass   |
| 2   | All operational                 | `[operational, operational]`                | `"operational"`  | Pass   |
| 3   | Single under_repair             | `[under_repair]`                            | `"under_repair"` | Pass   |
| 4   | Single inaccessible             | `[inaccessible]`                            | `"inaccessible"` | Pass   |
| 5   | Inaccessible beats under_repair | `[under_repair, inaccessible]`              | `"inaccessible"` | Pass   |
| 6   | Inaccessible beats operational  | `[operational, inaccessible]`               | `"inaccessible"` | Pass   |
| 7   | Under_repair beats operational  | `[operational, under_repair]`               | `"under_repair"` | Pass   |
| 8   | All three statuses present      | `[operational, under_repair, inaccessible]` | `"inaccessible"` | Pass   |
| 9   | Null status in feature          | `[{status: null}]`                          | `"operational"`  | Pass   |

### 4. Notification Message Builder (`tests/unit/notificationMessages.test.js`) — 6 tests

Tests the function that constructs user-facing notification messages when feature statuses change.

| #   | Test                                 | Expected Result                                                       | Status |
| --- | ------------------------------------ | --------------------------------------------------------------------- | ------ |
| 1   | Builds inaccessible message          | `"The lift at Main Library is now inaccessible. (Ground floor lift)"` | Pass   |
| 2   | Builds under_repair message          | `"The ramp at Sports Centre is under repair. (Main entrance ramp)"`   | Pass   |
| 3   | Builds operational message           | `"The lift at Main Library has been restored. (Ground floor lift)"`   | Pass   |
| 4   | Unknown status returns null          | `null`                                                                | Pass   |
| 5   | Message includes feature description | Contains `"Second floor lift"`                                        | Pass   |
| 6   | Message includes location name       | Contains `"Computer Science"`                                         | Pass   |

### 5. Feature Type to Preference Mapping (`tests/unit/typeToPreference.test.js`) — 7 tests

Tests the mapping from accessibility feature types to user preference column names, used when sending targeted notifications.

| #   | Test                             | Input              | Expected Result    | Status |
| --- | -------------------------------- | ------------------ | ------------------ | ------ |
| 1   | lift maps to lift_access         | `"lift"`           | `"lift_access"`    | Pass   |
| 2   | ramp maps to ramp_access         | `"ramp"`           | `"ramp_access"`    | Pass   |
| 3   | wide_path maps to wide_path      | `"wide_path"`      | `"wide_path"`      | Pass   |
| 4   | tactile_paving maps correctly    | `"tactile_paving"` | `"tactile_paving"` | Pass   |
| 5   | automatic_door has no preference | `"automatic_door"` | `null`             | Pass   |
| 6   | seating has no preference        | `"seating"`        | `null`             | Pass   |
| 7   | Unknown type returns undefined   | `"unknown_type"`   | `undefined`        | Pass   |

### 6. Accessibility — ARIA Labels & Roles (`tests/unit/ariaLabels.test.jsx`) — 29 tests

Component-level tests that render each page with mocked Supabase and AuthContext, then verify that all interactive elements have proper accessible names, labels, roles, and keyboard support. Uses `@testing-library/react` with `getByRole` and `getByLabelText` queries.

**LogIn page (4 tests)**

| #   | Test                                | Assertion                                                            | Status |
| --- | ----------------------------------- | -------------------------------------------------------------------- | ------ |
| 1   | Email input has accessible label    | `getByLabelText(/email/i)` exists                                    | Pass   |
| 2   | Password input has accessible label | `getByLabelText(/password/i)` exists                                 | Pass   |
| 3   | Login button has accessible name    | `getByRole('button', { name: /log in/i })` exists                    | Pass   |
| 4   | Sign up link has aria-label         | `getByRole('button', { name: /sign up for a new account/i })` exists | Pass   |

**SignUp page (4 tests)**

| #   | Test                                | Assertion                                                    | Status |
| --- | ----------------------------------- | ------------------------------------------------------------ | ------ |
| 5   | Email input has accessible label    | `getByLabelText(/email/i)` exists                            | Pass   |
| 6   | Password input has accessible label | `getByLabelText(/password/i)` exists                         | Pass   |
| 7   | Sign up button has accessible name  | `getByRole('button', { name: /sign up/i })` exists           | Pass   |
| 8   | Log in link has aria-label          | `getByRole('button', { name: /go to log in page/i })` exists | Pass   |

**Reports page (6 tests)**

| #   | Test                                                | Assertion                                                 | Status |
| --- | --------------------------------------------------- | --------------------------------------------------------- | ------ |
| 9   | Location select has associated label                | `getByLabelText(/location/i)` exists                      | Pass   |
| 10  | Feature select has associated label                 | `getByLabelText(/feature/i)` exists                       | Pass   |
| 11  | Description textarea has associated label           | `getByLabelText(/description/i)` exists                   | Pass   |
| 12  | Submit button has accessible name                   | `getByRole('button', { name: /submit report/i })` exists  | Pass   |
| 13  | Back button has aria-label                          | `getByRole('button', { name: /go back to map/i })` exists | Pass   |
| 14  | Feature select is disabled until location is chosen | `getByLabelText(/feature/i)` is disabled                  | Pass   |

**UserProfile page (7 tests)**

| #   | Test                                         | Assertion                                                   | Status |
| --- | -------------------------------------------- | ----------------------------------------------------------- | ------ |
| 15  | Renders toggle switches with role="switch"   | `getAllByRole('switch')` returns at least 1                 | Pass   |
| 16  | Each toggle has aria-checked attribute       | Every switch has `aria-checked`                             | Pass   |
| 17  | Each toggle has an aria-label                | Every switch has `aria-label`                               | Pass   |
| 18  | Toggles are keyboard accessible (tabIndex=0) | Every switch has `tabindex="0"`                             | Pass   |
| 19  | Toggle responds to Enter key                 | `aria-checked` changes from `"false"` to `"true"`           | Pass   |
| 20  | Toggle responds to Space key                 | `aria-checked` changes from `"false"` to `"true"`           | Pass   |
| 21  | Save preferences button has accessible name  | `getByRole('button', { name: /save preferences/i })` exists | Pass   |

**Moderation page (2 tests)**

| #   | Test                                       | Assertion                                              | Status |
| --- | ------------------------------------------ | ------------------------------------------------------ | ------ |
| 22  | Renders page heading                       | `getByRole('heading', { name: /moderation/i })` exists | Pass   |
| 23  | Shows "no pending reports" text when empty | `getByText(/no pending reports/i)` exists              | Pass   |

**Notification page (1 test)**

| #   | Test                                 | Assertion                                                  | Status |
| --- | ------------------------------------ | ---------------------------------------------------------- | ------ |
| 24  | Renders heading with accessible name | `findByRole('heading', { name: /notifications/i })` exists | Pass   |

**Navbar component (5 tests)**

| #   | Test                                    | Assertion                                              | Status |
| --- | --------------------------------------- | ------------------------------------------------------ | ------ |
| 25  | Has navigation landmark with aria-label | `getByRole('navigation', { name: /primary/i })` exists | Pass   |
| 26  | Has skip navigation link                | `getByText(/skip to main content/i)` exists            | Pass   |
| 27  | Skip link targets #main-content         | Link `href` equals `"#main-content"`                   | Pass   |
| 28  | Mobile menu button has aria-expanded    | Button has `aria-expanded="false"`                     | Pass   |
| 29  | Logo link has aria-label                | `getByLabelText(/home/i)` exists                       | Pass   |

---

## Integration Tests

Integration tests verify that multiple components and systems work together correctly. These include both Vitest-based integration tests (mocked backend) and Playwright end-to-end tests (real browser against the running application).

### 7. Session Expiry Redirect (`src/test/session-expiry.system.test.jsx`) — 1 test

An integration test that verifies the AuthContext, ProtectedRoute, and routing work together when a user's session expires mid-use. Renders the full App component with mocked Supabase auth.

| #   | Test                                                                 | Expected Result                                                                   | Status |
| --- | -------------------------------------------------------------------- | --------------------------------------------------------------------------------- | ------ |
| 1   | Redirects to login and clears protected content when session expires | Notification page is replaced by Login page; no protected content remains visible | Pass   |

**What it integrates:** AuthProvider + ProtectedRoute + App router + Supabase auth state change listener

### 8. Keyboard Navigation — Playwright (`tests/unit/keyboard.spec.js`) — 4 tests

End-to-end tests that verify the entire application is operable using only the keyboard, running in a real browser via Playwright.

| #   | Test                                                    | Expected Result                                                                     | Status   |
| --- | ------------------------------------------------------- | ----------------------------------------------------------------------------------- | -------- |
| 1   | Can complete login using only keyboard                  | Tab to email, type, Tab to password, type, Tab to button, Enter navigates to `/map` | Not Run  |
| 2   | All navbar links are reachable by Tab                   | Tabbing through the page reaches Map, Profile, and Notification links               | Not Run  |
| 3   | Preference toggles are operable by keyboard             | Focusing a toggle and pressing Space changes its `aria-checked` state               | Not Run  |
| 4   | Notification mark-as-read button is keyboard accessible | The "Mark read" button is focusable via keyboard                                    | Not Run  |

**What it integrates:** Full application (all pages, routing, Navbar, Supabase backend) tested through real browser interaction

**Note:** Playwright tests require a running dev server and installed browsers (`npx playwright install`). Run with `npx playwright test`.

### 9. Accessibility — Axe WCAG Audit — Playwright (`tests/unit/accessibility.spec.js`) — 5 tests

End-to-end tests that run the axe-core accessibility engine against each page in a real browser to detect WCAG violations automatically.

| #   | Test                          | Page Tested     | Expected Result      | Status   |
| --- | ----------------------------- | --------------- | -------------------- | -------- |
| 1   | Login page passes axe         | `/logIn`        | Zero WCAG violations | Not Run  |
| 2   | Map page passes axe           | `/map`          | Zero WCAG violations | Not Run  |
| 3   | User Profile page passes axe  | `/userProfile`  | Zero WCAG violations | Not Run  |
| 4   | Notifications page passes axe | `/notification` | Zero WCAG violations | Not Run  |
| 5   | Moderation page passes axe    | `/moderation`   | Zero WCAG violations | Not Run  |

**What it integrates:** Full rendered pages (HTML, CSS, ARIA attributes, colour contrast) validated against WCAG 2.1 rules via axe-core

**Note:** Requires `@axe-core/playwright` and a running dev server. Run with `npx playwright test`.

---

## Test Summary

| Category    | File                                      | Framework  | Tests | Passed | Failed | Not Run |
| ----------- | ----------------------------------------- | ---------- | ----- | ------ | ------ | ------- |
| Unit        | `tests/unit/formValidation.test.js`       | Vitest     | 16    | 16     | 0      | 0       |
| Unit        | `tests/unit/normaliseStatus.test.js`      | Vitest     | 12    | 12     | 0      | 0       |
| Unit        | `tests/unit/getLocationStatus.test.js`    | Vitest     | 9     | 9      | 0      | 0       |
| Unit        | `tests/unit/notificationMessages.test.js` | Vitest     | 6     | 6      | 0      | 0       |
| Unit        | `tests/unit/typeToPreference.test.js`     | Vitest     | 7     | 7      | 0      | 0       |
| Unit        | `tests/unit/ariaLabels.test.jsx`          | Vitest     | 29    | 29     | 0      | 0       |
| Integration | `src/test/session-expiry.system.test.jsx` | Vitest     | 1     | 1      | 0      | 0       |
| Integration | `tests/unit/keyboard.spec.js`             | Playwright | 4     | 0      | 0      | 4       |
| Integration | `tests/unit/accessibility.spec.js`        | Playwright | 5     | 0      | 0      | 5       |
| **Total**   |                                           |            | **89** | **80** | **0** | **9**  |
