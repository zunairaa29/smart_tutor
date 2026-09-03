# Smart Tutor — Design Direction

## Three stylistic approaches

### Theme Name: Midnight Observatory
Very dark, cinematic learning cockpit with violet orbital light, editorial typography, and glass surfaces that feel like instruments rather than generic cards.
Probability: 0.06

### Theme Name: Paper Lab
Warm off-white study desk with ink-like diagrams, sharp black typography, and electric violet annotations that make lessons feel tactile and authored.
Probability: 0.03

### Theme Name: Signal Bloom
A restrained black interface with lime and violet signal traces, data-led compositions, and kinetic transitions inspired by live system monitoring.
Probability: 0.08

## Selected approach: Midnight Observatory

### Design Movement
Neo-futurist editorialism: the composure of a premium research console, softened by luminous atmospheric depth and humanist writing.

### Core Principles
- **Teach in layers:** create a clear visual hierarchy from course context to next action to supporting detail.
- **Instrument, don’t decorate:** cards, rings, traces, and status indicators should explain state or invite action.
- **Contrast with atmosphere:** use near-black surfaces and carefully isolated violet light instead of noisy gradients everywhere.
- **Make progress feel physical:** use orbital lines, completion rings, and motion that suggest momentum through a course.

### Color Philosophy
The base is near-black ink (#08080D) so violet can behave like a signal rather than a wallpaper. Primary violet (#8B5CF6) marks agency and forward motion; electric lavender (#C4B5FD) is reserved for active states and readable highlights; muted plum and blue-violet neutrals keep long reading sessions calm. Light mode inverts the observatory into a warm lunar paper (#F6F5F2), retaining deep violet for structure and action.

### Layout Paradigm
Use an asymmetric, instrument-panel composition: a sticky glass nav, a split hero with a large editorial statement on the left and a floating learning telemetry panel on the right, then alternating wide and offset sections. On learning screens, privilege a generous conversation column with a narrow, vertically anchored module rail.

### Signature Elements
- **Orbital progress rings:** thin concentric rings with a single luminous sweep to show course and module state.
- **Telemetry labels:** small all-caps labels with micro separators, used for agent states, module numbers, and learning metadata.
- **Violet horizon line:** a soft horizontal light seam that appears at key section transitions and active surfaces.

### Interaction Philosophy
Interactions should feel like adjusting a precision instrument: quick, deliberate, and visible. Hover states lift surfaces by a few pixels, focus states show a violet halo, and transitions reveal what changed without stealing attention. Placeholder actions should use an informative toast rather than dead-end clicks.

### Animation
Use 180–260ms ease-out transitions for buttons, navigation, and cards. Let hero particles drift slowly and independently from content motion. Use 40–70ms staggered entrances for grouped dashboard metrics and message bubbles. Rings should sweep once when they become visible; active status dots should pulse gently. Respect reduced motion by freezing the scene and removing non-essential transforms.

### Typography System
Use **Space Grotesk** for display headings, course names, and numeric progress; use **DM Sans** for body copy, labels, and chat messages. Display hierarchy: oversized 64–88px hero title with tight leading, 36–48px section titles, 18–20px card titles, and 12–13px uppercase telemetry labels with generous letter spacing. Keep paragraph measure near 55–65 characters.

### Brand Essence
Smart Tutor is an agentic learning studio for curious builders who want a sharper path through Python and C++, pairing adaptive tutoring with visible momentum. Personality: **precise, encouraging, quietly ambitious**.

### Brand Voice
Headlines are confident and specific. CTAs are verbs with a clear next step. Microcopy explains system state in plain language, never pretending the AI is magical.

Example lines:
- “Build fluency, one deliberate step at a time.”
- “Tutor Agent is mapping your next concept.”

### Wordmark & Logo
A compact orbital mark: a violet open ring interrupted by a small square “lesson node,” paired with a custom all-lowercase wordmark where the “u” has a subtle notch echoing the node. The mark should work alone as the favicon and at the left of the wordmark.

### Signature Brand Color
**Signal Violet — #8B5CF6**, used as a focused beam for active learning rather than a broad background wash.

## Style Decisions

- The Smart Tutor logo always uses a compact violet orbital lesson-node mark paired with a custom all-lowercase wordmark; plain typed brand text alone is not used.
- Signal Violet #8B5CF6 is the primary action and progress color; cyan is reserved for online, ready, or system-health indicators.
- Every large panel exposes learning state through an instrument cue such as a ring, route trace, module rail, status label, or horizon seam.
