ZIG_GLOBAL_CACHE_DIR=$PWD/cache ${ZIG:-zig} cc -target wasm32-freestanding -nostdlib -O3 -g0 -Wl,--strip-all -fno-builtin -Wl,--no-entry -rdynamic src/view.c -o docs/view.wasm
