# Design System Integration Guide 🚀

## Overview
This guide helps developers integrate the new 10/10 design system into any new pages or features.

---

## Step 1: Import Design System Assets

```tsx
// Always import the Button component instead of raw buttons
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Badge } from '../components/ui/Badge'
import { EmptyState } from '../components/ui/EmptyState'
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton'
```

---

## Step 2: Use Consistent Layout Structure

### Page Header
```tsx
export function MyNewPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Page Title</h1>
        <p className="text-sm text-slate-500">Short description of page purpose.</p>
      </div>
      
      {/* Content goes here */}
    </div>
  )
}
```

### Card-Based Sections
```tsx
<Card className="max-w-2xl">
  <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Section Title</h2>
  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Section content</p>
</Card>
```

---

## Step 3: Implement Forms Correctly

### Simple Form
```tsx
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email'),
})

export function MyForm() {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  })

  return (
    <Card>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Name"
          placeholder="Enter your name"
          error={errors.name?.message}
          {...register('name')}
        />
        
        <Input
          label="Email"
          type="email"
          placeholder="your@email.com"
          error={errors.email?.message}
          {...register('email')}
        />

        <Button type="submit" variant="primary">
          Submit
        </Button>
      </form>
    </Card>
  )
}
```

---

## Step 4: Build Tables with DataTable

```tsx
import { DataTable } from '../components/DataTable'
import { Badge } from '../components/ui/Badge'

export function ItemsTable() {
  const rows = [
    { id: 1, name: 'Item 1', status: 'active' },
    { id: 2, name: 'Item 2', status: 'inactive' },
  ]

  return (
    <DataTable
      rows={rows}
      columns={[
        { key: 'name', header: 'Name' },
        { 
          key: 'status', 
          header: 'Status',
          render: (row) => (
            <Badge variant={row.status === 'active' ? 'success' : 'warning'}>
              {row.status}
            </Badge>
          )
        },
        {
          key: 'actions',
          header: 'Actions',
          render: (row) => (
            <div className="flex gap-2">
              <Button variant="secondary" size="sm">Edit</Button>
              <Button variant="danger" size="sm">Delete</Button>
            </div>
          )
        }
      ]}
    />
  )
}
```

---

## Step 5: Handle Loading & Empty States

```tsx
import { useQuery } from '@tanstack/react-query'

export function ItemsList() {
  const { data, isLoading } = useQuery({
    queryKey: ['items'],
    queryFn: () => api.items.list(),
  })

  if (isLoading) {
    return <LoadingSkeleton lines={5} />
  }

  if (!data?.length) {
    return (
      <EmptyState 
        title="No items found"
        subtitle="Create your first item to get started."
      />
    )
  }

  return (
    <DataTable rows={data} columns={[/* ... */]} />
  )
}
```

---

## Step 6: Button Usage Patterns

### Primary Action (Submit, Save)
```tsx
<Button variant="primary" onClick={handleSave}>
  Save Changes
</Button>
```

### Secondary Action (Cancel, Reset)
```tsx
<Button variant="secondary" onClick={handleCancel}>
  Cancel
</Button>
```

### Destructive Action (Delete)
```tsx
<Button variant="danger" onClick={handleDelete}>
  Delete
</Button>
```

### Ghost/Minimal Action
```tsx
<Button variant="ghost">
  Learn More
</Button>
```

### Action Groups
```tsx
<div className="flex gap-2">
  <Button variant="secondary">Back</Button>
  <Button variant="primary">Next</Button>
</div>
```

---

## Step 7: Color Usage in Custom Components

### Using Tailwind Color Classes
```tsx
// Primary color classes
className="text-primary"           // Text color
className="bg-primary"             // Background
className="border-primary"         // Border
className="hover:bg-primaryDark"   // Dark variant

// Status colors
className="text-green-600"         // Success
className="text-amber-600"         // Warning
className="text-red-600"           // Danger
className="text-blue-600"          // Info

// Neutral colors for text
className="text-slate-900"         // Dark text
className="text-slate-600"         // Medium text
className="text-slate-400"         // Light text
```

---

## Step 8: Accessibility Best Practices

### Always add labels to inputs
```tsx
<Input label="Email" {...register('email')} />
```

### Add aria-labels to icon buttons
```tsx
<button 
  className="rounded p-2"
  aria-label="Delete item"
  onClick={handleDelete}
>
  <TrashIcon />
</button>
```

### Use aria-invalid for form errors
```tsx
<input 
  aria-invalid={!!errors.field}
  className={errors.field ? 'border-red-500' : ''}
  {...register('field')}
/>
```

### Semantic HTML for regions
```tsx
<header>/* Main navigation */</header>
<main>/* Page content */</main>
<aside>/* Sidebar */</aside>
<footer>/* Footer content */</footer>
```

---

## Step 9: Dark Mode Support

The design system automatically supports light/dark modes. Just ensure:

```tsx
// ✅ Good - Uses semantic colors
className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white"

// ❌ Avoid - Hard-coded colors
className="bg-white text-black"

// ✅ Better - Use design system tokens
className="bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-50"
```

---

## Step 10: Responsive Design

Use Tailwind breakpoints for responsive layouts:

```tsx
// Mobile-first approach
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
  {/* Items */}
</div>

// Hide/show on breakpoints
<div className="hidden sm:block">
  {/* Only on small screens and up */}
</div>

<div className="block lg:hidden">
  {/* Hidden on large screens */}
</div>

// Responsive padding
<div className="p-4 md:p-6 lg:p-8">
  {/* 1rem, 1.5rem, 2rem */}
</div>
```

---

## Step 11: Testing Your Page

Before committing, verify:

- [ ] **Visual**: Page looks good in light and dark modes
- [ ] **Responsive**: Works on mobile (320px), tablet (768px), desktop (1024px+)
- [ ] **Accessibility**: 
  - [ ] Keyboard navigation works
  - [ ] Focus rings are visible
  - [ ] Screen reader friendly (test with NVDA/JAWS)
  - [ ] Color contrast passes WCAG AA
- [ ] **Performance**: No console errors
- [ ] **Functionality**: All buttons/forms work
- [ ] **Loading**: Skeleton loaders appear
- [ ] **Empty**: Empty state displays correctly

---

## Step 12: Common Patterns

### List with Actions
```tsx
<Card>
  <div className="space-y-3">
    {items.map(item => (
      <div key={item.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
        <div>
          <h4 className="font-semibold">{item.name}</h4>
          <p className="text-xs text-slate-500">{item.description}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm">Edit</Button>
          <Button variant="danger" size="sm">Remove</Button>
        </div>
      </div>
    ))}
  </div>
</Card>
```

### Filter Bar
```tsx
<Card className="border-none bg-slate-50 dark:bg-slate-800">
  <div className="grid gap-3 md:grid-cols-3">
    <Input placeholder="Search..." {...register('search')} />
    <select {...register('category')} className="rounded-lg border border-slate-300">
      <option value="">All categories</option>
      {/* Options */}
    </select>
    <Button>Apply Filters</Button>
  </div>
</Card>
```

### Stats Grid
```tsx
<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
  {stats.map(stat => (
    <Card key={stat.id}>
      <p className="text-xs uppercase text-slate-500">{stat.label}</p>
      <p className="mt-2 text-3xl font-bold text-primary">{stat.value}</p>
      <p className="mt-1 text-xs text-slate-600">{stat.change}</p>
    </Card>
  ))}
</div>
```

---

## Troubleshooting

### Buttons look wrong
- Ensure you're importing from `ui/Button.tsx`, not creating custom buttons
- Check variant prop: `primary | secondary | danger | ghost`

### Dark mode not working
- Verify `tailwind.config.js` has `darkMode: 'class'`
- Parent element should have `dark` class when toggled
- Check `index.css` has proper `.dark` selectors

### Colors not matching
- Verify color values in `brand.ts`
- Use Tailwind utilities: `text-primary`, `bg-primary`, not hex codes
- Check if Tailwind is purging unused styles

### Accessibility issues
- All `<button>` elements need `aria-label` if no text visible
- All `<input>` elements need associated `<label>`
- All interactive elements must be keyboard accessible
- Focus rings should always be visible

---

## Resources

- **Tailwind Docs**: https://tailwindcss.com/docs
- **React Hook Form**: https://react-hook-form.com
- **Lucide Icons**: https://lucide.dev
- **Accessibility**: https://www.w3.org/WAI/WCAG21/quickref/
- **Design Tokens**: See `frontend/src/config/designTokens.ts`

---

**Last Updated**: February 4, 2026  
**Version**: 1.0.0
