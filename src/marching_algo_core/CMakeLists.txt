add_library(marching_algo_core
    parametrizations.cpp
    marching_algo.cpp
)

target_include_directories(marching_algo_core
    PUBLIC ${CMAKE_CURRENT_SOURCE_DIR}/../include
)

target_link_libraries(marching_algo_core
    PUBLIC autodiff::autodiff Eigen3::Eigen
    PRIVATE nlohmann_json::nlohmann_json
)