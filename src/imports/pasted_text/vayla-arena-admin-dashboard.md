Tạo một Admin Dashboard hoàn chỉnh cho ứng dụng "Vayla Arena" — một nền tảng quản lý 
sự kiện Web3/GameFi. Sử dụng React + TypeScript, Tailwind CSS, shadcn/ui, 
TanStack Query (v5), TanStack Table (v8). Cấu trúc source theo FeatureBase pattern.

---

## 🎨 DESIGN SYSTEM

**Color Palette:**
- Sidebar background: #0d2318 (dark forest green)
- Sidebar active item: gradient từ #1a7a5e → #0f5e47
- Main background: #f5f7f5 (off-white)
- Accent / primary: #2ec99e (teal/mint green)
- Text primary: #ffffff (trên sidebar), #1a1a2e (trên main)
- Text secondary: #7ab89a (muted green trên sidebar)
- Card background: #ffffff
- Dark card (Platform section): #1a2035

**Typography:**
- Font: Inter hoặc DM Sans
- Sidebar nav labels: 14px medium
- Section headers: 18–22px semibold
- Stat numbers: 28–36px bold
- Sub-nav items: 13px regular, color muted

**Logo:**
- Icon hình tia sét ⚡ nền teal bo tròn
- Text "VAYLA ARENA" màu trắng, font bold tracking-wide

---

## 📐 LAYOUT STRUCTURE

### Sidebar (fixed, width: 280px)
[Logo: ⚡ VAYLA ARENA]
[Dashboard] ← active state: gradient teal button full width, icon trắng
[Active Events] ← icon Calendar

Event List
Event Detail

[Total Submissions] ← icon ListChecks

Submission List
Submission Detail

[Settlement Pending] ← icon CheckCircle

Result Finalize

[Users] ← icon Users

User List
User Summary

[Treasury] ← icon Wallet

Asset Overview

[Risk / Monitoring] ← icon ShieldAlert

Failed Transactions
Risk Flags

[Admin / Settings] ← icon Settings

Admins & Roles
Audit Log
System Settings

[Log out] ← bottom, icon LogOut, màu muted

- Nav items có icon teal bên trái, label màu trắng/xanh nhạt
- Sub-items thụt vào 24px, màu #7ab89a, không có icon
- Active item được highlight gradient teal
- Hover state: background rgba(46,201,158,0.1)

### Main Content Area

**Header:**
- Search bar góc trên phải (placeholder "Search...")
- Icon kính lúp

**Welcome Section:**
- "Welcome back, [Admin Name]" — heading lớn
- Badge: 🟢 Web3 Operations Active

**Stats Cards Row** (grid 4 cols):
1. Active Events — icon Calendar teal — value: **24**
2. Total Submissions — icon FileText — value: **1,284**  
3. Settlement Pending — icon Clock — value: **7**
4. Total Users — icon Users — value: **3,920**

Mỗi card: white background, bo tròn 12px, shadow nhẹ, label nhỏ màu muted trên, số lớn bold dưới.

**Platform Overview Section** (horizontal scroll cards):
Card tối (#1a2035) cho từng platform/asset:
- Logo platform (avatar teal)
- Tên platform
- FEES COLLECTED: **45,200 USDC**
- DISTRIBUTED: **32,850 USDC**

**Events Table Section:**
Title: "Events"
Columns: EVENT NAME | STATUS | SUBMISSIONS | PRIZE POOL | DATE | ACTIONS

Dữ liệu mẫu:
| GM | Global Metaverse Summit | Active | 312 | 10,000 USDC | 2024-03-15 | [View] |
| DP | DePIN Public Initiative | Pending | 89 | 5,500 USDC | 2024-03-20 | [View] |
| NT | NFT Trading Spotlight | Active | 201 | 7,200 USDC | 2024-03-18 | [View] |
| WC | Web3 Creator Challenge | Draft | 45 | 3,000 USDC | 2024-03-25 | [View] |

Footer: "Total 24 open events"

---

## 🗂 FEATUREBASE FOLDER STRUCTURE
src/
├── features/
│   ├── dashboard/
│   │   ├── components/
│   │   │   ├── StatsCard.tsx
│   │   │   ├── PlatformCard.tsx
│   │   │   └── WelcomeBanner.tsx
│   │   ├── hooks/
│   │   │   └── useDashboardStats.ts   ← TanStack Query
│   │   ├── types/
│   │   │   └── dashboard.types.ts
│   │   └── index.tsx                  ← Dashboard page
│   │
│   ├── events/
│   │   ├── components/
│   │   │   ├── EventsTable.tsx        ← TanStack Table
│   │   │   └── EventStatusBadge.tsx
│   │   ├── hooks/
│   │   │   └── useEvents.ts           ← TanStack Query
│   │   ├── types/
│   │   │   └── event.types.ts
│   │   └── index.tsx
│   │
│   └── shared/
│       ├── components/
│       │   ├── Sidebar.tsx
│       │   ├── SearchBar.tsx
│       │   └── Layout.tsx
│       └── types/
│           └── common.types.ts
│
├── lib/
│   ├── queryClient.ts                 ← TanStack Query setup
│   └── mockData.ts                    ← Mock API data
│
└── app/
├── App.tsx
└── router.tsx                     ← React Router v6

---

## ⚙️ KỸ THUẬT YÊU CẦU

### TanStack Query (v5)
- Setup `QueryClient` với `staleTime: 5 * 60 * 1000`
- Custom hooks: `useDashboardStats()`, `useEvents()`, `usePlatforms()`
- Dùng `useQuery` với mock fetch (Promise + setTimeout để giả lập API)
- Hiển thị loading skeleton khi fetching
- Error boundary cơ bản

### TanStack Table (v8)
- `useReactTable` với `getCoreRowModel`, `getSortedRowModel`, `getFilteredRowModel`, `getPaginationRowModel`
- Column definitions typed với `ColumnDef<Event>`
- Global filter (search)
- Sorting trên các cột
- Pagination: 10 rows/page
- Custom cell renderers cho: Status badge, Avatar initials, Actions button

### shadcn/ui Components dùng:
- `Card`, `CardContent`, `CardHeader`
- `Badge` (cho Event Status: Active=green, Pending=yellow, Draft=gray)
- `Button`
- `Input` (search)
- `Table`, `TableHeader`, `TableBody`, `TableRow`, `TableCell`
- `ScrollArea` (sidebar, platform cards)
- `Separator`
- `Skeleton` (loading states)
- `Tooltip`

### TypeScript Types:
```typescript
interface Event {
  id: string
  initials: string
  color: string
  name: string
  status: 'active' | 'pending' | 'draft' | 'closed'
  submissions: number
  prizePool: string
  date: string
}

interface DashboardStats {
  activeEvents: number
  totalSubmissions: number
  settlementPending: number
  totalUsers: number
}

interface Platform {
  id: string
  name: string
  logo: string
  feesCollected: string
  distributed: string
}
```

---

## ✅ YÊU CẦU CHẤT LƯỢNG

1. **Pixel-perfect** theo design ảnh: sidebar dark green, main content light
2. **Fully typed** — không dùng `any`
3. **Responsive**: sidebar collapse thành icon-only trên tablet
4. **Sidebar navigation** có thể click chuyển section (dùng React state hoặc React Router)
5. **Mock data** đủ 10–15 events để test pagination
6. **Loading states** với Skeleton component trong khi query đang fetch
7. **Hover/active states** mượt mà trên sidebar items
8. **Color scheme** phải khớp chính xác: sidebar `#0d2318`, accent `#2ec99e`
9. Export tất cả components đúng theo FeatureBase (barrel exports qua `index.ts`)
10. Comment rõ ràng từng section quan trọng

Bắt đầu với file `src/features/shared/components/Layout.tsx` và `Sidebar.tsx`, 
sau đó `src/features/dashboard/index.tsx`, cuối cùng `src/features/events/components/EventsTable.tsx`.