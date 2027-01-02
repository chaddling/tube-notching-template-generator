cmake_minimum_required(VERSION 3.16)
project(tube_notching_template_generator LANGUAGES CXX)

# autodiff requires C++17 or newer
if(NOT CMAKE_BUILD_TYPE)
  set(CMAKE_BUILD_TYPE Release)
endif()

set(CMAKE_CXX_FLAGS "-Wall -Wextra")
set(CMAKE_CXX_FLAGS_DEBUG "-g")
set(CMAKE_CXX_FLAGS_RELEASE "-O2")
set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

include(FetchContent)

FetchContent_Declare(
    eigen
    GIT_REPOSITORY https://gitlab.com/libeigen/eigen.git
    GIT_TAG        3.4.0
    GIT_SHALLOW    TRUE
)

FetchContent_Declare(
    autodiff
    GIT_REPOSITORY https://github.com/autodiff/autodiff/
    GIT_TAG        main
)

FetchContent_Declare(
    json
    URL https://github.com/nlohmann/json/releases/download/v3.12.0/json.tar.xz
)

# Will complain about Eigen if not disabled
set(AUTODIFF_BUILD_TESTS OFF CACHE BOOL "" FORCE)
set(AUTODIFF_BUILD_EXAMPLES OFF CACHE BOOL "" FORCE)
set(AUTODIFF_BUILD_PYTHON OFF CACHE BOOL "" FORCE)
set(AUTODIFF_BUILD_DOCS OFF CACHE BOOL "" FORCE)

# Turn off Eigen's testing
set(BUILD_TESTING OFF CACHE BOOL "" FORCE)

FetchContent_MakeAvailable(autodiff eigen json)

add_library(marching_algo_core
    marching_algo_core/parametrizations.cpp
    marching_algo_core/marching_algo.cpp
)

target_link_libraries(marching_algo_core
	PUBLIC autodiff::autodiff Eigen3::Eigen
	PRIVATE nlohmann_json::nlohmann_json
)

add_executable(marching_algo marching_algo/cli.cpp)

target_link_libraries(marching_algo PRIVATE marching_algo_core)

if(EMSCRIPTEN)
    target_compile_options(marching_algo PRIVATE "-sUSE_SDL=2")
    target_link_options(marching_algo PRIVATE
        "-sWASM=1"
        "-sMODULARIZE=1"
        "-sUSE_SDL=2"
        "-sALLOW_MEMORY_GROWTH=1"
        "-lembind"
        "-sSINGLE_FILE=1"
        "-sEXPORT_NAME=createMyApp"
    )
endif()
