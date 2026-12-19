# Crimbo 26 map highlighter: design

Approved by the author on 2026-12-19. Host: `KingdomOfLoathing/standalone/crimbo26-helper.js` 0.6.

**Intent.** See on the labyrinth's map where chosen things are, such as "Dig through" targets, without
reading the lists of Accessible Mode.

**Behaviour.** A "Highlight" button next to "View Whole Map" opens a menu: "Dig through" plus every kind of
place the game lists, with counts, several at once, remembered. An element filter applies to places only.
Kinds differ by shape as well as colour. Marks keep a minimum size at every zoom and never catch clicks.
Spent places and dug targets lose their mark; new ones need "Refresh".

**Approaches.**

- Own transparent canvas over the map (chosen): independent of the game's painting, position from `c26roombox`.
- Drawing into the game's canvas: rejected, the game repaints it on every frame.
- Filtering the Accessible Mode lists: rejected, shows nothing on the map.

**Constraint.** The game builds its place data only in Accessible Mode, so the script enters and leaves
that mode within one task when it needs fresh data.

**Non-goals.** No nearest-target search, no automatic digging.
