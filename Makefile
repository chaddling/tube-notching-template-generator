.PHONY: cli wasm frontend clean test-frontend test-cpp

cli:
	cmake -S . -B build && cmake --build build

wasm:
	emcmake cmake -S . -B build-wasm && cmake --build build-wasm && cp ./build-wasm/marching_algo.js ./public/marching_algo.js
	echo "Build and copied marching_algo.js to frontend/public/"

app:
	npm install

clean:
	rm -rf build
	rm -rf wasm-build

test-frontend:
	npm run test ./tests/frontend

test-cpp:
	make cli && ctest --test-dir build --output-on-failure
