import urllib.request

urls = [
    "https://pin.it/u8WXbaCRh",
    "https://pin.it/50sqlFGORx",
    "https://pin.it/4QCant3Jp"
]

for url in urls:
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        res = urllib.request.urlopen(req)
        print(f"{url} -> {res.geturl()}")
    except Exception as e:
        print(f"Error resolving {url}: {e}")
