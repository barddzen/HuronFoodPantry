# Facebook posts on the pantry site: David's steps

Goal: a scheduled Lambda reads the pantry Page's own posts and the site shows them as "News from the pantry". Page profile ID: `100067649997052`. The Page plugin reports its Page ID as `169056330546505`; confirm which one the API uses in step 5.

## Before the call

1. Find out who runs the Page. Ask them to log in and check that the pantry appears under "See all profiles". If it doesn't, they are not the person who can do this.
2. Write your Facebook account's email address and your phone number on `instructions-for-pantry.html`, then print it. The email must be the one on your Facebook account.
3. Do it together, in person or on a call. They type their own password. You never see it.

If "Page access" is missing, the Page may belong to a Meta business portfolio. Access is then given in Meta Business Suite, under Settings > Accounts > Pages.

## After they click Confirm

1. Accept the invitation Facebook emails you. Do it during the call.
2. Check that you can switch into the Page.
3. At developers.facebook.com, create an app under your own account and leave it in Development mode. You are its admin, so you have a role on both the app and the Page.
4. Log in through the app and grant `pages_show_list` and `pages_read_engagement`.
5. Exchange the short-lived user token for a long-lived one, then call `/me/accounts` with it. Store the pantry's Page token in Secrets Manager. It never goes in the site's JavaScript.
6. Test `GET /{page-id}/feed?fields=message,full_picture,permalink_url,created_time`. If it returns posts, the Lambda can be built.

## What Meta's docs say, and what they don't

- Standard Access is enough for an app used only by people with a role on it. Business verification is tied to Advanced Access.
- The Pages API overview also says Page permissions need App Review once an app goes live. Stay in Development mode.
- Page tokens made from a long-lived user token have no expiration date, but can be invalidated. The Lambda needs to alert on a failed token, and the site keeps showing the last good posts.
- Permissions unused for 90 days must be granted again. A daily job should avoid that.
- Not confirmed by the docs read: that these two permissions are all `/feed` needs. Step 6 settles it.

## Build notes

- Copy each post's photo to S3 instead of linking to Facebook's image address.
- Decide whether every post appears automatically, or only posts the pantry marks. Posts can name or picture people.

## Sources (checked 2026-12-26)

- https://www.facebook.com/help/187316341316631
- https://developers.facebook.com/documentation/development/graph-api/overview/access-levels
- https://developers.facebook.com/documentation/pages-api/overview
- https://developers.facebook.com/documentation/pages-api/posts
- https://developers.facebook.com/docs/facebook-login/guides/access-tokens/get-long-lived/
- https://developers.facebook.com/documentation/development/permissions
