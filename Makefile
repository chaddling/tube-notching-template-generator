.PHONY: cli wasm frontend clean

cli:
	cmake -S src/ -B build && cmake --build build

wasm:
	emcmake cmake -S src/ -B build-wasm && cmake --build build-wasm && cp ./build-wasm/my_app.js ./public/my_app.js
	echo "Build and copied my_app.js to frontend/public/"

app:
	npm install

clean:
	rm -rf build
	rm -rf wasm-build
