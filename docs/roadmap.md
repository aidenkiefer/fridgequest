# FridgeQuest roadmap

This is the product roadmap. The [GitHub Project](https://github.com/users/aidenkiefer/projects/4) carries current work status and priority. The [feature stages](feature-stages.md) record the original release scope and readiness criteria.

## Release stages and development layers

MVP, v1, v2, and v3 are release checkpoints. The foundation, quality-of-life, game-design, and proposed live-operations layers describe the work itself. Layers can advance in parallel. For example, real meals first enter the cooking log, then become shareable with friends, then provide progress for the game.

| Development layer | Focus now | Work it supports |
| --- | --- | --- |
| Foundation | Make the signed-in pantry, recipe, cooking, and meal-log loop reliable. Finish accessibility, production feedback, and physical-device verification. | Accounts, pantry data, meal records, device readiness, and safe social foundations. |
| Quality of life and social | Make core flows feel connected. Refine navigation, quick meals, tablet layouts, visual coverage, the chef closet, and friend experiences. | Settings, groceries and sharing, pantry pictures, original art, and cosmetic catalog. |
| Game design | Make cooking feel like progress. Pilot the Crumbs economy, then test a weekly featured dish and a small opening campaign. | Quest and streak progression, Crumb sources and sinks, optional events, NPCs, and kitchen unlocks. |
| Live operations (proposed) | Plan how to sustain the game after launch. | Content cadence, seasonal rotations, reward balancing, accessibility maintenance, and moderation. |

| Release checkpoint | Current reading |
| --- | --- |
| MVP | The solo cooking loop has merged. Real-device expiry reminders and locked-phone timer behavior still need verification. |
| v1 | Friends-only social, shared groceries, cook-alongs, quests, the first shop, profile streaks, seasonal visuals, and UI sounds have merged. |
| v2 | Tags, broader chef customization, pantry kinds, Recipe improvements, and iPad layouts have merged. Both ingredient art batches are in the app. Other original art replacement continues. |
| v3 closed beta | Core product and moderation rules have merged. Finish current-base accessibility review, signed-in Recipe QA, production feedback, and physical-device QA before handoff. Work through the [Supabase security list](beta-security.md) before inviting anyone. |
| Public launch and later | Confirm art provenance and recipe-provider readiness separately. Game design can be tested in small slices before launch. Native packages, offline use, and the optional experimental chef remain backlog. |

## Progress through 29 December 2026

Reviewed PR activity since 28 December in Chicago time. GitHub recorded 57 product merges and two open product PRs at the snapshot. The entries below describe the resulting main-branch scope. Branch-only work appears under Current work.

| Delivered | Scope |
| --- | --- |
| Core kitchen | Accounts, pantry quantities and expiry, cook-now matching, starter and personal recipes, guided timers, and logged meals with photos or pixel dishes. [Core matching](https://github.com/aidenkiefer/fridgequest/pull/57) · [Meal completion](https://github.com/aidenkiefer/fridgequest/pull/74) |
| Social and baseline progression | Friends-only sharing, reactions, cook-alongs, shared grocery lists, quests, cosmetic shop, and profile insights. [Friends feed](https://github.com/aidenkiefer/fridgequest/pull/89) · [Groceries](https://github.com/aidenkiefer/fridgequest/pull/90) · [Quests and shop](https://github.com/aidenkiefer/fridgequest/pull/91) |
| Beta safety and kitchen rules | Reporting, blocking, meal-photo visibility, local pantry dates, ingredient aliases, timers that survive navigation, starter templates, home-screen assets, and feedback-link code. [Trust and safety](https://github.com/aidenkiefer/fridgequest/pull/102) · [Beta rules](https://github.com/aidenkiefer/fridgequest/pull/104) · [Feedback integration](https://github.com/aidenkiefer/fridgequest/pull/110) |
| Quick meals and tablets | Pantry kinds and recipe eligibility, a separate Quick Meals & Leftovers list, and responsive iPad portrait and landscape layouts. [Pantry data](https://github.com/aidenkiefer/fridgequest/pull/106) · [Pantry UI](https://github.com/aidenkiefer/fridgequest/pull/111) · [iPad layouts](https://github.com/aidenkiefer/fridgequest/pull/112) |
| Recipe overhaul | Friend and starter detail entry points, persistent search and filters, pantry checklist, draft-to-saved personal variants, ingredient search, household measures, and minute-based timers. [Shared recipe links](https://github.com/aidenkiefer/fridgequest/pull/113) · [Starter cooking](https://github.com/aidenkiefer/fridgequest/pull/114) · [Browse](https://github.com/aidenkiefer/fridgequest/pull/116) · [Detail and variants](https://github.com/aidenkiefer/fridgequest/pull/118) · [Entry and measures](https://github.com/aidenkiefer/fridgequest/pull/119) |
| Art | Batch 1 and its reuse templates appear in the app. Batch 2 added 28 approved pictures covering the last 48 catalog ingredients, so none of the 211 use the plain fallback. [Batch 1 wiring](https://github.com/aidenkiefer/fridgequest/pull/115) · [Template reuse](https://github.com/aidenkiefer/fridgequest/pull/117) · [Batch 2 source](https://github.com/aidenkiefer/fridgequest/pull/120) · [Batch 2 in the app](https://github.com/aidenkiefer/fridgequest/pull/135) |

## Current work

| State | Work and completion condition |
| --- | --- |
| In review | Resolve conflicts in the accessibility PR, rerun CI on current main, and verify screen readers, contrast, focus, and reduced motion. [Issue #53](https://github.com/aidenkiefer/fridgequest/issues/53) · [PR #109](https://github.com/aidenkiefer/fridgequest/pull/109) |
| In progress | Finish the Settings and navigation branch, then validate signed-in phone and physical iPad flows. Keep Recipe regression in its own work item. [UX audit #121](https://github.com/aidenkiefer/fridgequest/issues/121) |
| Ready for QA | Run authenticated Recipe writes, saved-copy attribution, pantry matching, and cooking checks on the merged stack. The PRs verified fixture flows and simulated widths. [Recipe QA #122](https://github.com/aidenkiefer/fridgequest/issues/122) |
| In progress | Replace the remaining legacy art: small icons, utensils, badges, avatars, and UI chrome, plus the final brand mark. Saved pictures for custom pantry items have merged; confirm them in a signed-in pantry. [Original art #49](https://github.com/aidenkiefer/fridgequest/issues/49) · [Saved pictures #123](https://github.com/aidenkiefer/fridgequest/issues/123) · [PR #129](https://github.com/aidenkiefer/fridgequest/pull/129) |
| In progress | Set the feedback destination and verify iPhone Safari Home Screen installation. Production Help currently lacks the feedback action and push is disabled. Configure push and verify expiry nudges and locked-phone timer behavior. [Beta feedback #55](https://github.com/aidenkiefer/fridgequest/issues/55) · [Push #14](https://github.com/aidenkiefer/fridgequest/issues/14) · [Timer QA #33](https://github.com/aidenkiefer/fridgequest/issues/33) |
| In progress | Review and stage the locally verified Crumbs pilot. The expanded economy, six-offer Chicago rotation, and duplicate gifting are branch work. [Crumbs #124](https://github.com/aidenkiefer/fridgequest/issues/124) · [Economy design](cosmetic-shop.md) |
| Ready | Fit the first reusable avatar cosmetic layers before expanding the catalog. [Cosmetic templates #125](https://github.com/aidenkiefer/fridgequest/issues/125) · [Art production plan](cosmetic-art-production.md) |

## Future design

- Add Send to everyone and Economy stats to the [admin dashboard](admin-dashboard.md#later).
- Prototype a weekly featured dish after the Crumbs pilot. Use it to refine which rules can serve seasonal challenges and friend events. [Featured dish #126](https://github.com/aidenkiefer/fridgequest/issues/126)
- Keep mystery crates disabled until there is an approved earned-Crumb price, exclusive loot pool, visible odds, and duplicate policy. [Mystery crates #127](https://github.com/aidenkiefer/fridgequest/issues/127)
- Outline and test Home Sweet Home with one NPC, a few real cooking milestones, and a displayable kitchen unlock. Use that evidence to shape the later sequential campaign. [Campaign #128](https://github.com/aidenkiefer/fridgequest/issues/128) · [Campaign draft](campaign-roadmap.md)
- Complete the public-launch art and recipe rights review. The owner has chosen to proceed with the current recipe library for noncommercial closed beta. [Art provenance](art-provenance.md) · [Recipe-provider review #50](https://github.com/aidenkiefer/fridgequest/issues/50)
