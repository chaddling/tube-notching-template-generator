add_executable(marching_algo cli.cpp)

set_target_properties(marching_algo PROPERTIES
    RUNTIME_OUTPUT_DIRECTORY ${CMAKE_BINARY_DIR}
)

target_link_libraries(marching_algo PRIVATE marching_algo_core)

if(EMSCRIPTEN)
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
