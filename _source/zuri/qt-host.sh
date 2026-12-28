export QT_QPA_PLATFORM=offscreen QT_QPA_PLATFORM_PLUGIN_PATH=/usr/lib/x86_64-linux-gnu/qt5/plugins/platforms QTWEBENGINE_CHROMIUM_FLAGS="--disable-gpu --disable-dev-shm-usage" QT_QUICK_BACKEND=software
/opt/slicer/5.12.4/Slicer --no-splash --no-main-window --disable-cli-modules --disable-loadable-modules --disable-scripted-loadable-modules --python-script "$PWD/qt-host.py"
