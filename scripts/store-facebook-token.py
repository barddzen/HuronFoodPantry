#!/usr/bin/env python3
"""Turn a short-lived Facebook user token into a long-lived Page token and store it in Secrets Manager.

Reads the app secret and user token from the clipboard, clears it after each, and never prints either.
"""
import getpass
import json
import re
import subprocess
import sys
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime

APP_ID = "1195396409507150"
PAGE_ID = "169056330546505"
SECRET_NAME = "huronfoodpantry/facebook-page-token"
REGION = "us-east-2"
GRAPH = "https://graph.facebook.com/v27.0"


def graph(path, token=None, post=None, **params):
    url = f"{GRAPH}/{path}"
    if params:
        url += "?" + urllib.parse.urlencode(params)
    request = urllib.request.Request(url, data=urllib.parse.urlencode(post).encode() if post else None)
    if token:
        request.add_header("Authorization", f"Bearer {token}")
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            return json.load(response)
    except urllib.error.HTTPError as error:
        try:
            message = json.load(error)["error"]["message"]
        except (ValueError, KeyError):
            message = f"HTTP {error.code}"
        sys.exit(f"Facebook refused {path}: {message}")


def aws(*args, stdin=None):
    return subprocess.run(
        ["aws", "secretsmanager", *args, "--region", REGION, "--output", "json"],
        input=stdin, capture_output=True, text=True,
    )


def store(value):
    exists = aws("describe-secret", "--secret-id", SECRET_NAME)
    if exists.returncode == 0:
        result = aws("put-secret-value", "--secret-id", SECRET_NAME, "--secret-string", "file:///dev/stdin", stdin=value)
    elif "ResourceNotFoundException" in exists.stderr:
        result = aws("create-secret", "--name", SECRET_NAME, "--description",
                     "Read-only Facebook Page token for the Huron Helping Hands site",
                     "--secret-string", "file:///dev/stdin", stdin=value)
    else:
        result = exists
    if result.returncode != 0:
        sys.exit(f"AWS refused: {result.stderr.strip()}")


def day(timestamp):
    return "never" if not timestamp else datetime.fromtimestamp(timestamp).strftime("%Y-%m-%d")


def from_clipboard(name, pattern):
    while True:
        getpass.getpass(f"\nCopy the {name}, then press Return here (no need to paste): ")
        value = subprocess.run(["pbpaste"], capture_output=True, text=True).stdout.strip()
        if re.fullmatch(pattern, value):
            subprocess.run(["pbcopy"], input="", text=True)
            print(f"Got the {name}.")
            return value
        print(f"The clipboard doesn't hold the {name} ({len(value)} characters). Copy it and try again.")


def main():
    app_secret = from_clipboard("app secret", r"[0-9a-f]{32}")
    user_token = from_clipboard("access token", r"EAA[0-9A-Za-z]{50,}")

    long_lived = graph("oauth/access_token", post={
        "grant_type": "fb_exchange_token",
        "client_id": APP_ID,
        "client_secret": app_secret,
        "fb_exchange_token": user_token,
    })["access_token"]

    pages = graph("me/accounts", token=long_lived, fields="id,name,access_token", limit=100)["data"]
    page = next((p for p in pages if p["id"] == PAGE_ID), None)
    if not page:
        names = ", ".join(p["name"] for p in pages) or "none"
        sys.exit(f"The pantry's page was not shared with the app. Pages shared: {names}")

    info = graph("debug_token", token=f"{APP_ID}|{app_secret}", input_token=page["access_token"])["data"]
    print(f"\nPage: {page['name']}")
    print(f"Permissions: {', '.join(info.get('scopes', []))}")
    print(f"Token expires: {day(info.get('expires_at'))}")
    print(f"Data access expires: {day(info.get('data_access_expires_at'))}")

    posts = graph(f"{PAGE_ID}/posts", token=page["access_token"],
                  fields="message,created_time,permalink_url,full_picture", limit=5)["data"]
    print(f"\nLatest posts read: {len(posts)}")
    for post in posts:
        text = " ".join(post.get("message", "(no text)").split())[:70]
        print(f"  {post['created_time'][:10]}  photo: {'yes' if post.get('full_picture') else 'no '}  {text}")

    store(json.dumps({"page_id": PAGE_ID, "page_token": page["access_token"]}))
    print(f"\nStored in Secrets Manager as {SECRET_NAME}.")


if __name__ == "__main__":
    main()
