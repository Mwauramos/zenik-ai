python build.py
mkdir -p tmpqa
sed "s/const hosted=location.*/const hosted=false/" Pumba-Receptionist.html > tmpqa/Pumba-Receptionist.html
python -m http.server 8134 --directory tmpqa --bind 127.0.0.1 >/tmp/lablog 2>&1 & server=$!
timeout 25 bash qt.sh >/tmp/labqt 2>&1
kill $server
grep -E 'GET /(qa|error)' /tmp/lablog
