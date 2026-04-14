# 🧪 Design System Testing Checklist

## Pre-Testing Setup
- [ ] Clear browser cache
- [ ] Close other applications
- [ ] Test on multiple browsers
- [ ] Test on mobile device
- [ ] Disable browser extensions that modify styling

---

## 🎨 Visual Testing

### Light Mode
- [ ] **LoginPage**: Card looks clean, button is blue
- [ ] **DashboardPage**: Stats cards have correct colors
- [ ] **AnnouncementsPage**: Table headers are light blue
- [ ] **UsersPage**: Inputs have clear borders
- [ ] **TicketsPage**: Forms are readable
- [ ] **NotFoundPage**: 404 text is bold and blue
- [ ] **ForbiddenPage**: 403 text has red accent
- [ ] **All pages**: Text contrast is readable
- [ ] **All pages**: Spacing is consistent
- [ ] **All pages**: No overlapping elements

### Dark Mode
- [ ] **Toggle button** works in header
- [ ] **LoginPage**: Dark card background, white text
- [ ] **DashboardPage**: Stats cards are dark slate
- [ ] **AnnouncementsPage**: Table is dark with light text
- [ ] **UsersPage**: Inputs have dark backgrounds
- [ ] **TicketsPage**: Forms are dark-themed
- [ ] **NotFoundPage**: 404 is visible in dark mode
- [ ] **ForbiddenPage**: 403 red accent visible
- [ ] **All pages**: No white flashes
- [ ] **All pages**: Colors are still readable
- [ ] **Navigation**: Sidebar colors work
- [ ] **Buttons**: All variants visible

---

## 🔘 Component Testing

### Button Component
- [ ] Primary button: Blue background, white text
- [ ] Primary hover: Darker blue
- [ ] Primary disabled: Grayed out, not clickable
- [ ] Secondary button: White background, blue text, border
- [ ] Secondary hover: Light blue background
- [ ] Danger button: Red background, white text
- [ ] Danger hover: Darker red
- [ ] Ghost button: Transparent, text colored
- [ ] All buttons: Rounded corners
- [ ] All buttons: Proper spacing

### Card Component
- [ ] Card background: White in light, dark slate in dark
- [ ] Card shadow: Subtle shadow present
- [ ] Card border: Subtle border visible
- [ ] Card padding: Content is well-spaced
- [ ] Card corner: Rounded (0.75rem)
- [ ] Multiple cards: Consistent styling

### Input Component
- [ ] Input border: Visible and correct color
- [ ] Input focus: Ring appears (3px blue)
- [ ] Input placeholder: Visible and light
- [ ] Input text: Clear and readable
- [ ] Input label: Appears above field
- [ ] Input error: Red border and error message
- [ ] Input dark mode: Dark background, light text
- [ ] Multiple inputs: Consistent styling

### Badge Component
- [ ] Default badge: Gray background
- [ ] Success badge: Green background, readable text
- [ ] Warning badge: Amber background
- [ ] Danger badge: Red background
- [ ] Info badge: Blue background
- [ ] All badges: Rounded corners
- [ ] All badges: Small size

### Table Component
- [ ] Header row: Light blue background, proper text color
- [ ] Data rows: Alternating, readable
- [ ] Row hover: Subtle hover effect
- [ ] Pagination: Buttons are styled
- [ ] Pagination prev: Disabled when on first page
- [ ] Pagination next: Disabled when on last page
- [ ] Dark mode: All text readable

### Loading Skeleton
- [ ] Skeleton lines: Present and animated
- [ ] Pulse animation: Smooth and continuous
- [ ] Dark mode: Visible and animated

### Empty State
- [ ] Title: Clear and prominent
- [ ] Subtitle: Provides helpful context
- [ ] Border: Dashed border visible
- [ ] Dark mode: Readable

---

## ⌨️ Keyboard Navigation

### Login Page
- [ ] Tab to email input: Focus ring visible
- [ ] Tab to password input: Focus ring visible
- [ ] Tab to submit button: Focus ring visible
- [ ] Enter on button: Form submits
- [ ] Shift+Tab: Reverse navigation works

### Dashboard
- [ ] Tab through all elements: Logical order
- [ ] All interactive: Focusable with keyboard

### Tickets Page
- [ ] Tab through form fields: All accessible
- [ ] Tab through table: Buttons accessible
- [ ] Dropdowns: Keyboard operable
- [ ] Buttons: Clickable with Enter

### All Pages
- [ ] Tab order: Logical and expected
- [ ] Focus visible: Always clear where focus is
- [ ] No focus trap: Can always escape modals/forms
- [ ] Escape key: Closes any open elements

---

## 🌐 Responsive Design

### Mobile (320px)
- [ ] Sidebar: Collapses or hidden
- [ ] Navigation: Hamburger menu visible
- [ ] Content: Single column layout
- [ ] Tables: Horizontally scrollable (or stacked)
- [ ] Buttons: Full width or stacked
- [ ] Forms: Single column
- [ ] Text: Readable without zooming

### Tablet (768px)
- [ ] Sidebar: Visible or toggleable
- [ ] Tables: 2-column layout where appropriate
- [ ] Grid: 2-3 columns
- [ ] Navigation: Both menu and buttons visible

### Desktop (1024px+)
- [ ] Sidebar: Always visible
- [ ] Content: Multi-column layout
- [ ] Tables: Full width with horizontal scroll if needed
- [ ] Grid: 3-4 columns

### All Breakpoints
- [ ] No horizontal scrollbar (unless needed)
- [ ] No overlapping text
- [ ] Padding/margins scale appropriately
- [ ] Images responsive
- [ ] Modals centered

---

## ♿ Accessibility Testing

### Color Contrast
- [ ] Text vs background: WCAG AA minimum
- [ ] Link colors: Distinguishable from regular text
- [ ] Error messages: Clear and colored red
- [ ] Disabled states: Still readable

### Focus Indicators
- [ ] All interactive elements: Has focus ring
- [ ] Focus ring: 3px blue outline with offset
- [ ] Focus ring: Visible on keyboard navigation
- [ ] Focus ring: Visible in both light and dark mode

### Form Labels
- [ ] Every input: Has associated label
- [ ] Labels: Properly connected with `htmlFor`
- [ ] Required fields: Marked or indicated
- [ ] Error messages: Associated with fields
- [ ] Aria-invalid: Set on error inputs

### Semantic HTML
- [ ] Headings: Proper hierarchy (h1, h2, h3)
- [ ] Navigation: Uses `<nav>` element
- [ ] Main content: Uses `<main>` element
- [ ] Footers: Uses `<footer>` element
- [ ] Buttons: Uses `<button>` not `<div>` or `<span>`
- [ ] Links: Uses `<a>` tags with href

### Screen Reader Testing
- [ ] Page title: Announced correctly
- [ ] Navigation: Announces all links
- [ ] Buttons: Label announced correctly
- [ ] Form fields: Labels announced
- [ ] Tables: Headers announced
- [ ] Images: Alt text provided (if applicable)
- [ ] Empty states: Content announced

### Reduced Motion
- [ ] Animations disabled: When prefers-reduced-motion set
- [ ] Transitions removed: When prefers-reduced-motion set
- [ ] Pulse effect: Disabled in dark mode if needed

---

## 🔗 Link & Navigation Testing

### Navigation Menu
- [ ] Home link: Takes to dashboard
- [ ] Announcements: Shows announcements page
- [ ] Tickets: Shows tickets page
- [ ] Users: Shows users page
- [ ] Documents: Shows documents page
- [ ] Active link: Highlighted in blue
- [ ] Hover state: Background color changes
- [ ] Mobile: Hamburger menu works

### Page Links
- [ ] All internal links: Navigate correctly
- [ ] Links underlined: Or otherwise distinguishable
- [ ] Link color: Blue and consistent

---

## 📝 Form Testing

### Login Form
- [ ] Email validation: Shows error if invalid
- [ ] Password required: Shows error if empty
- [ ] Submit: Works with valid data
- [ ] Submit: Shows loading state
- [ ] Submit: Disabled while loading
- [ ] Error message: Displayed if login fails

### Create Ticket Form
- [ ] Subject required: Shows error
- [ ] Description required: Shows error
- [ ] Priority dropdown: All options visible
- [ ] Submit button: Enabled with valid data
- [ ] Submit button: Disabled without required fields
- [ ] Success: Form clears after submit
- [ ] Error: Error message displayed

### Filter Forms
- [ ] Search field: Filters results
- [ ] Dropdown filters: Work correctly
- [ ] Clear filters: Resets all fields
- [ ] Form auto-submits: On field change (if applicable)

---

## 📊 Data Display Testing

### Tables
- [ ] Rows render: All data visible
- [ ] Columns aligned: Proper alignment
- [ ] Pagination: Works correctly
- [ ] Row count: Shows correct number
- [ ] Sorting: Works if implemented
- [ ] Empty table: Shows empty state
- [ ] Loading: Shows skeleton

### Lists
- [ ] Items render: All items visible
- [ ] Scroll: Scrollable if many items
- [ ] Formatting: Consistent formatting
- [ ] Empty: Shows empty state

### Stats/Cards
- [ ] Numbers: Correct values
- [ ] Labels: Clear and descriptive
- [ ] Colors: Correct for status
- [ ] Icons: Visible if present

---

## 🌙 Dark Mode Testing

### Toggle
- [ ] Theme button: In header
- [ ] Toggle works: Switches between light/dark
- [ ] Persists: Setting saved in localStorage
- [ ] Respects: System preference on first load

### All Pages Light Mode
- [ ] Text readable: Good contrast
- [ ] Backgrounds: White or light
- [ ] Accent colors: Blue visible

### All Pages Dark Mode
- [ ] Text readable: Good contrast
- [ ] Backgrounds: Dark slate
- [ ] Accent colors: Light blue visible
- [ ] No white: No harsh white flashes
- [ ] Shadows: Still visible and subtle

---

## ⚡ Performance Testing

### Load Time
- [ ] Page load: < 3 seconds
- [ ] Images: Load without lag
- [ ] Interactions: Responsive

### Memory
- [ ] No memory leak: Same after long use
- [ ] Smooth scrolling: No jank
- [ ] Animations: Smooth at 60fps

### Bundle Size
- [ ] Design tokens: < 2KB
- [ ] Components: < 5KB gzipped
- [ ] Total CSS: Reasonable size

---

## 🐛 Bug Reporting

### If You Find an Issue

1. **Screenshot** - Take a screenshot of the issue
2. **Browser** - Note which browser and version
3. **Steps** - Write exact steps to reproduce
4. **Expected** - What should happen
5. **Actual** - What actually happens
6. **Environment** - Light/dark mode, device type

**Report Format:**
```
Title: [Component] Issue description

Browser: Chrome 120 on Windows 10
Mode: Dark mode / Light mode
Device: Desktop / Mobile (iPhone 12)

Steps to reproduce:
1. Navigate to X page
2. Click Y button
3. Observe Z behavior

Expected: Should show correct color
Actual: Shows wrong color (bright white)
Screenshot: [attached]

Fix priority: High / Medium / Low
```

---

## ✅ Final Sign-Off

| Category | Status | Tester | Date |
|----------|--------|--------|------|
| Visual Design | [ ] | _____ | ____ |
| Keyboard Nav | [ ] | _____ | ____ |
| Responsive | [ ] | _____ | ____ |
| Accessibility | [ ] | _____ | ____ |
| Forms | [ ] | _____ | ____ |
| Performance | [ ] | _____ | ____ |
| Dark Mode | [ ] | _____ | ____ |
| **Overall** | [ ] Pass | _____ | ____ |

---

## 📋 Notes

```
[Space for testing notes and observations]




```

---

**Testing Checklist Version**: 1.0.0  
**Last Updated**: February 4, 2026  
**Status**: Ready for QA
