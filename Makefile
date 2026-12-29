.PHONY: cli wasm frontend clean

cli:
	cmake -S src/ -B build && cmake --build build

wasm:
	emcmake cmake -S src/ -B wasm-build && cmake --build wasm-build && cp ./wasm-build/my_app.js ./public/my_app.js
	echo "Build and copied my_app.js to frontend/public/"

app:
	npm install

clean:
	rm -rf build
	rm -rf wasm-build
