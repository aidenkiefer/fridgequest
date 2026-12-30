# Friends content and photo visibility

## Meal photos

- The uploader can view their own photos. An unposted meal and photo stay out of the kitchen feed and friend profiles.
- A cook-along tag explicitly shares that meal and photo with the tagged cook in their cooking log, including while the meal is unposted. The picker explains this before tagging.
- Posting shares the meal and photo with accepted mutual friends. Unposting removes feed and friend-profile access. Existing cook-along tags still share the meal with the tagged cooks.
- Social views request new signed links under the viewer's Supabase session. Links already issued by those views can remain usable until their ten-minute expiry. This includes links issued before unposting or blocking.

## Blocking

A block hides profiles, shared recipes, meals, and photos between the two cooks and prevents friend-code lookup, new requests, and new cook-along tags between them. The block removes the pair's friendship or pending request and their existing cook-along tags in both directions. Gifts between them that nobody has claimed go back to the sender. It also hides each cook's comments, hearts, and stickers from the other on a shared friend's post. It leaves each cook's own meal history and the other cook's photos intact.

The blocker can unblock the cook from Friends. Unblocking opens the way for a new friend request. Previously removed friendships and tags need to be created again. A block set by the other cook stays in effect until they remove it.

## Reporting

The author of a report can choose a reason for a visible friend's profile, a visible meal photo, or a visible comment by another cook. Reports go to the private `content_reports` queue. A repeat submission for the same item from the same account leaves the first report in place. The reported cook receives no notification.

Admins review reports under Reports in the [admin dashboard](admin-dashboard.md), which shows the reported name, photo, or comment as it is now. An admin can open a reported photo only while its report is waiting for review. The queue is also `public.content_reports` in the Supabase Table Editor, filtered by `reviewed_at IS NULL`. A profile target identifies a profile row, a photo target identifies a meal row, and a comment target identifies a meal comment. Use the report reason and the live content to review the report, then set `reviewed_at` when resolved. Reports store identifiers and reasons. Content deleted before review may be unavailable. Access to the queue stays with the project operators.
