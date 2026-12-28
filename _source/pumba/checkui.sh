python -m http.server 8134 --directory public --bind 127.0.0.1 >/tmp/lablog 2>&1 & server=$!
timeout 25 bash qt.sh >/tmp/labqt 2>&1
kill $server
tail -15 /tmp/labqt
