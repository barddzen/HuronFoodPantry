"""Copy the pantry's latest Facebook posts to the site as news/posts.json plus photos.

Tags the pantry can put in a post: #noweb keeps it off the site, #pin keeps it on top.
Any failure raises before posts.json is written, so the site keeps the last good posts.
"""
import json
import os
import re
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone

GRAPH = "https://graph.facebook.com/v27.0"
FIELDS = "id,created_time,message,permalink_url,full_picture"
SHOW = 3
LOOK_BACK = 25
MAX_TEXT = 280
PREFIX = "news/"
FEED_KEY = PREFIX + "posts.json"
REMOVED_PHOTO = b'<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>'


def fetch_posts(page_id, token):
    query = urllib.parse.urlencode({"fields": FIELDS, "limit": LOOK_BACK})
    request = urllib.request.Request(f"{GRAPH}/{page_id}/posts?{query}")
    request.add_header("Authorization", f"Bearer {token}")
    try:
        with urllib.request.urlopen(request, timeout=20) as response:
            return json.load(response)["data"]
    except urllib.error.HTTPError as error:
        detail = error.read().decode("utf-8", "replace")[:500]
        raise RuntimeError(f"Facebook returned {error.code}: {detail}") from None


def has_tag(post, tag):
    return re.search(rf"#{tag}\b", post.get("message", ""), re.IGNORECASE) is not None


def clean_text(message):
    text = re.sub(r"#pin\b", "", message, flags=re.IGNORECASE)
    text = " ".join(text.split())
    if len(text) <= MAX_TEXT:
        return text
    return text[:MAX_TEXT].rsplit(" ", 1)[0].rstrip(".,;:!-") + "…"


def choose_posts(posts):
    """Newest first, one pinned post on top, repeats of the same text shown once."""
    chosen, seen = [], set()
    for post in sorted(posts, key=lambda p: p["created_time"], reverse=True):
        text = clean_text(post.get("message", ""))
        if has_tag(post, "noweb") or not text:
            continue
        key = re.sub(r"\W+", "", text).lower() or text
        if key in seen:
            continue
        seen.add(key)
        chosen.append(post)
    pinned = next((p for p in chosen if has_tag(p, "pin")), None)
    if pinned:
        chosen.remove(pinned)
        chosen.insert(0, pinned)
    return chosen[:SHOW]


def feed_entry(post):
    entry = {
        "id": post["id"].split("_")[-1],
        "date": post["created_time"],
        "text": clean_text(post["message"]),
        "url": post["permalink_url"],
        "pinned": has_tag(post, "pin"),
    }
    if post.get("full_picture"):
        entry["photo"] = f"{PREFIX}{entry['id']}.jpg"
    return entry


def download(url):
    with urllib.request.urlopen(url, timeout=20) as response:
        content_type = response.headers.get_content_type()
        if not content_type.startswith("image/"):
            raise RuntimeError(f"Expected a photo, got {content_type}")
        return response.read(), content_type


def sync(page_id, token, previous, put):
    """Publish through put(key, body, content_type, max_age) and return the new feed."""
    posts = choose_posts(fetch_posts(page_id, token))
    if not posts:
        raise RuntimeError("Facebook returned no posts to show")

    old_photos = {p["photo"] for p in previous.get("posts", []) if p.get("photo")}
    entries = [feed_entry(post) for post in posts]
    for post, entry in zip(posts, entries):
        if entry.get("photo") and entry["photo"] not in old_photos:
            body, content_type = download(post["full_picture"])
            put(entry["photo"], body, content_type, 300)

    feed = {"updated": datetime.now(timezone.utc).isoformat(timespec="seconds"), "posts": entries}
    put(FEED_KEY, json.dumps(feed, ensure_ascii=False).encode(), "application/json; charset=utf-8", 300)

    # Blank photos that left the feed, so one deleted on Facebook doesn't stay public here.
    for key in old_photos - {e.get("photo") for e in entries}:
        put(key, REMOVED_PHOTO, "image/svg+xml", 300)
    return feed


def lambda_handler(event, context):
    import boto3
    from botocore.exceptions import ClientError

    secret = boto3.client("secretsmanager").get_secret_value(SecretId=os.environ["SECRET_NAME"])
    credentials = json.loads(secret["SecretString"])
    if event.get("check_only"):
        posts = choose_posts(fetch_posts(credentials["page_id"], credentials["page_token"]))
        return {"would_show": [feed_entry(p) for p in posts]}

    s3 = boto3.client("s3")
    bucket = os.environ["SITE_BUCKET"]

    def put(key, body, content_type, max_age):
        s3.put_object(Bucket=bucket, Key=key, Body=body, ContentType=content_type,
                      CacheControl=f"public, max-age={max_age}")

    try:
        previous = json.load(s3.get_object(Bucket=bucket, Key=FEED_KEY)["Body"])
    except ClientError as error:
        if error.response["Error"]["Code"] != "NoSuchKey":
            raise
        previous = {}

    feed = sync(credentials["page_id"], credentials["page_token"], previous, put)
    print(f"Published {len(feed['posts'])} posts: {', '.join(p['id'] for p in feed['posts'])}")
    return {"published": len(feed["posts"])}
