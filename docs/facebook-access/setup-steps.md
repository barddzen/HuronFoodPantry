# Facebook posts on the pantry site: David's steps

Goal: a scheduled Lambda reads the pantry Page's own posts and the site shows them as "News from the pantry".

**Status 2026-12-26: live.** `scripts/setup-facebook-sync.sh`, run on the admin profile, created the role, Lambda, hourly schedule and failure alert, and posts show on the home page.

- Page ID for the API: `169056330546505` (the profile URL uses `100067649997052`)
- Meta app: "Huron Pantry Website", ID `1195396409507150`, unpublished, no business portfolio
- Token: Secrets Manager `huronfoodpantry/facebook-page-token` in us-east-2, JSON with `page_id` and `page_token`
- Granted: `pages_show_list`, `pages_read_engagement`, `public_profile`

## The recipe that worked

1. Accept the invite at facebook.com/pages/?category=invites, under "Page management invites". Facebook asks for a passkey or password.
2. Register at developers.facebook.com ("Get Started"), then Create App. Use case: Content management > "Manage everything on your Page". Business portfolio: "I don't want to connect a business portfolio yet".
3. In the use case's Permissions list, add `pages_read_engagement`. `pages_show_list` is already on.
4. Open the Graph API Explorer in a normal browser (the approval pop-up did not open in the Claude Browser pane). Pick the app, tick both permissions, Generate Access Token, and share only the one Page.
5. Run `python3 /Users/davidyutzy/Development/HuronFoodPantry/scripts/store-facebook-token.py`. It reads the app secret (App settings > Basic) and the token from the clipboard, trades them for a Page token, tests it and stores it. For another Page, change `APP_ID`, `PAGE_ID` and `SECRET_NAME` at the top.

The original plan follows.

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
- Confirmed by test: these two permissions are enough to read `/{page-id}/posts` with the app unpublished.
- The stored token shows "expires: never" but "data access expires: 2027-03-26". Meta's docs list both permissions among those that do not expire, and don't say what that date does to a Page token. Check that posts still load after 2027-03-26; if not, repeat recipe steps 4 and 5.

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
- https://developers.facebook.com/documentation/facebook-login/auth-vs-data
