include(FetchContent)

FetchContent_Declare(
    googletest
    GIT_REPOSITORY https://github.com/google/googletest.git
    GIT_TAG        v1.15.2
    GIT_SHALLOW    TRUE
)

set(gtest_build_tests OFF CACHE BOOL "" FORCE)
FetchContent_MakeAvailable(googletest)

add_executable(test_marching_algo marching_algo_core/test_marching_algo.cpp)
add_executable(test_parametrizations marching_algo_core/test_parametrizations.cpp)

target_link_libraries(test_marching_algo PRIVATE marching_algo_core GTest::gtest_main)
target_link_libraries(test_parametrizations PRIVATE marching_algo_core GTest::gtest_main)

add_test(NAME TestMarchingAlgo COMMAND test_marching_algo)
add_test(NAME TestParametrizations COMMAND test_parametrizations)
