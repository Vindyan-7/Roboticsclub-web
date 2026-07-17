# Robotics Club: Final Visual Specification & Homepage Structure

This document details the refined, production-ready visual system and page architecture for the college **Robotics Club** landing page. It translates the original layout into a professional, academic-tech visual language, standardizes its design tokens, and structures the sections to be fully build-ready and easily integrated with a future admin panel.

---

## 1. Visual System Foundations

To pivot away from "SaaS startup templates" and avoid neon or sci-fi clichés, we establish a clean, structured, and premium academic-tech aesthetic. It relies on precise geometry, generous but structured whitespace, and high-quality type contrast.

### Color Palette (Tokens)
We use a unified CSS-variable-ready palette using tailwind-compatible HSL or Hex values.

| Token | Hex Value | Purpose |
| :--- | :--- | :--- |
| `--color-primary-navy` | `#0B192C` | Base dark color, dominant brand color, headers, main titles. |
| `--color-secondary-teal` | `#1E515A` | Academic tech accent, subheadings, labels, secondary buttons. |
| `--color-accent-amber` | `#D97706` | Primary action indicator, highlight borders, achievements (Rank #1). |
| `--color-bg-base` | `#F8F9FA` | Page background, clean off-white with cool undertones. |
| `--color-surface` | `#FFFFFF` | Card surfaces, dropdowns, table rows. |
| `--color-border-subtle` | `rgba(11, 25, 44, 0.08)` | Crisp, hairline dividers (1px). |
| `--color-text-charcoal` | `#1E293B` | High-contrast, readable body copy. |
| `--color-text-muted` | `#64748B` | Labels, metadata, auxiliary text. |

### Typography
- **Headings (Display/H1/H2)**: `Plus Jakarta Sans` or `Outfit` (sans-serif)
  - *Rationale*: Modern, geometric, clean terminal curves, giving a precise engineering feel.
- **Body & Code/Labels**: `Inter` (sans-serif) for body; `JetBrains Mono` or `Fira Code` for technical metadata/tags.
  - *Rationale*: Extremely legible on screens of all sizes, with high-quality micro-spacing.

### Spacing & Layout Rhythm
- **Container**: Max width of `1280px` (`max-w-7xl`) with responsive padding.
- **Section Padding**: `clamp(4rem, 8vw, 8rem)` vertical padding to ensure comfortable breathing room while reducing excessive "dead space" on desktop viewports.
- **Card Spacing**: `gap-6` or `gap-8` on grids to keep structural components separate.

### Borders & Shadows
- **Borders**: Thin `1px` solid borders (`--color-border-subtle`) instead of soft gradients or colors.
- **Border Radius**: `4px` (for a sharp, precise, laboratory-instrument aesthetic) or `8px` max. Avoid large bubbly rounds (like 16px+).
- **Shadows**:
  - Regular cards: `box-shadow: 0 4px 12px rgba(11, 25, 44, 0.02), 0 1px 3px rgba(11, 25, 44, 0.04);`
  - High-priority hover: `box-shadow: 0 10px 25px -5px rgba(11, 25, 44, 0.05), 0 8px 16px -8px rgba(11, 25, 44, 0.05);`

---

## 2. Component Refinement Specifications

We must standardize all UI components to present a consistent design vocabulary across the page.

### A. Buttons
Buttons represent the active elements of the UI and must have uniform height, weight, and micro-interactions.

- **Primary Button (`.btn-primary`)**:
  - Background: `--color-accent-amber` (with text in white/navy).
  - Hover: Slightly darker amber (`#B45309`), scale up slightly (`scale(1.02)`), transition speed `200ms ease`.
- **Secondary Button (`.btn-secondary`)**:
  - Background: Transparent, Border: `1px solid --color-secondary-teal`, Text: `--color-secondary-teal`.
  - Hover: Background: `rgba(30, 81, 90, 0.05)`, Text: `--color-secondary-teal`.
- **Icon Button (`.btn-icon`)**:
  - Round or soft-square button with custom border, size matching text, light icon (`feather-icons` style, stroke width `1.75px`).

```css
/* Button Component Foundation */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.625rem 1.25rem;
  font-size: 0.875rem;
  font-weight: 500;
  border-radius: 4px;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
  cursor: pointer;
}
```

### B. Cards & Surfaces
Cards in the gallery, leadership, and goals sections should share the same footprint:
- Card base: White surface, border `1px solid var(--color-border-subtle)`.
- Image header container: Hidden overflow, exact aspect ratios (e.g., `16:9` for project showcases, `4:3` or `1:1` for leadership profile images).
- Hover state: Elevation translation `translateY(-3px)`, subtle shadow amplification, border changes to `var(--color-secondary-teal)` at `0.1` opacity.

### C. Headings & Narrative Hierarchy
- **Section Headers**: A standard wrapper that avoids disjointed sections.
  ```html
  <div class="section-header">
    <span class="section-tagline">PROJECTS</span>
    <h2 class="section-title">Active Projects & Competitions</h2>
    <p class="section-desc">Glimpses of our recent builds and events.</p>
  </div>
  ```
- **Styling Rules**:
  - `.section-tagline`: `font-family: var(--font-mono); font-size: 0.75rem; color: var(--color-secondary-teal); letter-spacing: 0.15em; text-transform: uppercase;`
  - `.section-title`: `font-family: var(--font-display); font-size: 2.25rem; font-weight: 700; color: var(--color-primary-navy); margin-top: 0.5rem;`
  - `.section-desc`: `font-size: 1rem; color: var(--color-text-muted); margin-top: 0.75rem; max-width: 600px;`

---

## 3. Section-Specific Refinements

```mermaid
graph TD
    A[Sticky Header] --> B[Hero Section]
    B --> C[Active Projects Gallery]
    C --> D[Leadership Placeholders]
    D --> E[Semester Goals Grid]
    E --> F[Leaderboard Table]
    F --> G[Footer]
```

### 1. Hero Section: Precision Grid Composition
- **The Issue**: In the original screenshot, the Hero text floats in an expansive sea of empty white space, looking slightly detached.
- **Refinement**:
  - Introduce a subtle CSS-only background blueprint or technical dot grid (`background-image: radial-gradient(var(--color-border-subtle) 1px, transparent 1px); background-size: 24px 24px;`).
  - Restrain the hero block height. Instead of occupying a full screen height (`100vh`), constrain it to a maximum height of `700px` (or `65vh`).
  - Vertically align the elements:
    - **Pill Badge**: Make the "Recruiting" badge smaller, use a sharp border instead of a capsule: `padding: 0.25rem 0.75rem; border-radius: 4px; border: 1px solid var(--color-secondary-teal); background: rgba(30, 81, 90, 0.04); color: var(--color-secondary-teal); font-family: var(--font-mono); font-size: 0.75rem;`.
    - **Action Buttons**: Align the primary and secondary button widths, centering them cleanly, with a slightly reduced margin under the description.

### 2. Active Projects Gallery: Engineering Showcase
- **The Issue**: The gallery images in the original display a standard crop. It looks generic and doesn't showcase structured specifications.
- **Refinement**:
  - Treat gallery cards as "Project Profiles".
  - Add engineering data tags to each card, such as:
    - `Status: [BUILDING / DEPLOYED / PREPARATION]`
    - `System: [ROVER / UAV / MECHATRONICS]`
  - Use a fixed aspect ratio of `16:9` for images. Provide a neat, structured overlay when hovered.
  - Implement a fallback CSS visual placeholder (e.g. an outline wireframe diagram of a gear/robot with grid lines) for projects that do not yet have an image uploaded, making the site robust to missing assets.

```
+-------------------------------------------------+
| [ IMAGE AREA: Aspect Ratio 16:9 ]               |
|                                                 |
| [Status Tag: Active]       [Category: Rover]    |
+-------------------------------------------------+
| Autonomous Arm Alpha                            |
| First place at Regional Mechatronics Summit     |
| Tech: C++, ROS2, SolidWorks                     |
+-------------------------------------------------+
```

### 3. Club Leadership: Dynamic Profiles
- **The Issue**: The leadership section features high-resolution profile pictures that are hard to replicate for normal students, and the cards don't feel like a template that a student administrator can update from a dashboard.
- **Refinement**:
  - Redefine cards to look like **Profile ID Cards**.
  - Image area should support a standard portrait (`4:5`) or square (`1:1`) profile frame.
  - Design a CSS placeholder avatar (a stylized robotic blueprint head or initials) if no image is available.
  - Add structured data rows below the name:
    - **Role**: `Club President` or `Vice President`
    - **Academic Major**: `Mechanical Engineering, Senior`
    - **Team focus**: `Control Systems / Hardware`
    - **Social Channels**: Small, minimalist text links/icons for `GitHub`, `LinkedIn`, `Portfolio`.

### 4. Semester Goals: Clean Micro-Grid
- **The Issue**: The goals grid (6 elements) feels uniform and a bit text-heavy with single line descriptions.
- **Refinement**:
  - Arrange them into a clean `3x2` grid on desktop and `1x1` on mobile.
  - Use monochrome feather icons colored in `var(--color-secondary-teal)`.
  - Add progress tracker bars or status tags (e.g. `[Progress: 75%]` or `[Goal Met]`) to make it feel like an active engineering log rather than static text boxes.

### 5. Member Leaderboard: Data-Ready Performance View
- **The Issue**: The yellow background for Rank #1 feels bright and less premium. The layout lacks data columns and doesn't look easily queryable from a database.
- **Refinement**:
  - Keep a clean table design with a header.
  - Ranks #1, #2, #3 get distinct badges:
    - **#1 Rank**: A thin amber vertical accent border on the left edge of the row, bold gold icon next to the number.
    - **#2 Rank**: A slate/silver icon.
    - **#3 Rank**: A bronze icon.
  - Add structural data columns to mimic a production database schema:
    - **Rank** (`int`)
    - **Member** (`string` with avatar placeholder)
    - **Logged Hours** (`int`)
    - **Active Project** (`string`)
    - **Score** (`int`)
  - Use a clean segmented tab control for filtering (`All-Time`, `Semester`, `Monthly`).
  - Tab controls should use a flat background pill style:
    ```css
    .leaderboard-tabs {
      background: rgba(11, 25, 44, 0.03);
      border-radius: 4px;
      padding: 0.25rem;
      display: inline-flex;
    }
    .leaderboard-tab-btn.active {
      background: var(--color-surface);
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
      color: var(--color-primary-navy);
    }
    ```

---

## 4. Mobile Responsiveness Strategy

To build a premium mobile experience, we avoid standard layout shifts and scaling down:

1. **Navigation Drawer**:
   - Instead of a generic full-screen overlay, use a sleek sidebar slide-out (width `300px`) coming from the right.
   - Use a light, dark-tinted backdrop blur (`backdrop-filter: blur(8px); background: rgba(11, 25, 44, 0.4)`).
   - Navigation links should stack with a generous touch target (`44px` height minimum) and include small right arrows or sub-labels (e.g. "Home -> Welcome").
2. **Leadership Cards**:
   - On screens `< 768px`, stack cards in a single column.
   - On screens `< 480px`, modify the card structure to use a horizontal layout: profile image on the left (`80px` square), details on the right, to prevent taking up too much vertical scroll.
3. **Goals Grid**:
   - Collapse the `3x2` grid into a `2x3` grid on tablet and a single-column list on mobile.
   - For mobile screens, allow users to collapse descriptions and view just the goal titles and icons to save vertical screen space.
4. **Leaderboard Table**:
   - Responsive tables often break on mobile. We apply a CSS wrapper:
     ```css
     .table-container {
       overflow-x: auto;
       -webkit-overflow-scrolling: touch;
     }
     ```
   - On mobile screens, hide secondary columns (like "Active Project" and "Logged Hours") and show only Rank, Member Name, and Score, keeping the main layout readable without clipping.

---

## 5. Notes for Turning this into Code

### Proposed CSS Custom Properties Setup
Create a stylesheet containing your design tokens for clean CSS authoring:

```css
:root {
  /* Color Palette */
  --color-primary-navy: #0B192C;
  --color-secondary-teal: #1E515A;
  --color-accent-amber: #D97706;
  --color-bg-base: #F8F9FA;
  --color-surface: #FFFFFF;
  --color-border-subtle: rgba(11, 25, 44, 0.08);
  --color-text-charcoal: #1E293B;
  --color-text-muted: #64748B;

  /* Typography */
  --font-display: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-body: 'Inter', system-ui, -apple-system, sans-serif;
  --font-mono: 'JetBrains Mono', monospace;

  /* Transitions */
  --transition-smooth: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}
```

### Dynamic Section Database & API Mapping

Prepare the frontend markup to be easily populated dynamically from an admin backend (e.g., Node/Express or Firebase Firestore).

#### Member Schema (Leaderboard)
```json
{
  "id": "mem_01",
  "name": "Marcus Wong",
  "avatar_url": "/assets/avatars/marcus_w.jpg",
  "points": 1240,
  "logged_hours": 112,
  "active_project": "Autonomous Arm Alpha",
  "rank": 1
}
```

#### Project Schema (Gallery)
```json
{
  "id": "proj_arm_alpha",
  "title": "Autonomous Arm Alpha",
  "status": "Active",
  "category": "Mechatronics",
  "description": "First place at regional mechatronics summit.",
  "image_url": "/assets/projects/arm_alpha.jpg",
  "tags": ["C++", "ROS2", "CAD"]
}
```

---

## 6. Refined Homepage Structure

The block layout flow ensures each section transitions smoothly into the next, maintaining visual interest with alternating solid and soft background blocks.

```
+-----------------------------------------------------------------+
|  [Logo] RoboClub       Home  Gallery  Leadership  Leaderboard  | [CTA: Join] |  <-- Sticky Header
+-----------------------------------------------------------------+
|                                                                 |
|                 [ Recruiting for Fall Semester ]                |
|               RoboClub: Engineering the Future                  |  <-- Hero Section
|             Where theory meets practical building.              |      (Dot grid bg)
|                                                                 |
|                   [Join Team]   [Learn More]                    |
|                                                                 |
+-----------------------------------------------------------------+
|  ACTIVE PROJECTS & COMPETITIONS                 [<] [>] Buttons |
|  +-------------------+  +-------------------+  +-------------+  |  <-- Gallery Section
|  | [ Image (16:9) ]  |  | [ Image (16:9) ]  |  | [ Image ]   |  |      (Off-white bg)
|  | Arm Alpha         |  | Rover Coding      |  | Drone Test  |  |
|  +-------------------+  +-------------------+  +-------------+  |
+-----------------------------------------------------------------+
|  CLUB LEADERSHIP (The minds behind the machines)                |
|  +---------------------------+   +---------------------------+  |  <-- Leadership Section
|  | [ Portrait Image (1:1) ]  |   | [ Portrait Image (1:1) ]  |  |      (White bg)
|  | Alex Chen                 |   | Sarah Jenkins             |  |
|  | Major: MechEng, Senior    |   | Major: CS, Junior         |  |
|  +---------------------------+   +---------------------------+  |
+-----------------------------------------------------------------+
|  SEMESTER GOALS                                                 |
|  +--------------+  +--------------+  +--------------+           |  <-- Goals Grid
|  | [Icon] Goal  |  | [Icon] Goal  |  | [Icon] Goal  |           |      (Off-white bg)
|  +--------------+  +--------------+  +--------------+           |
+-----------------------------------------------------------------+
|  MEMBER LEADERBOARD                            [AllTime][Monthly]|  <-- Leaderboard Section
|  +------------------------------------------------------------+ |      (White bg)
|  | Rank | Member Name         | Active Project   | Score      | |
|  |------------------------------------------------------------| |
|  |  #1  | Marcus Wong         | Arm Alpha        | 1,240 pts  | |
|  |  #2  | Elena Rodriguez     | Rover Coding     | 1,180 pts  | |
|  +------------------------------------------------------------+ |
+-----------------------------------------------------------------+
|  RoboClub   Privacy Policy | Terms | Contact      (c) 2026      |  <-- Footer
+-----------------------------------------------------------------+
```
