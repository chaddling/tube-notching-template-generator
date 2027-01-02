#include <string>
#include <vector>

#include <gtest/gtest.h>

#include "marching_algo.hpp"

TEST(MarchingAlgo, ReturnsOnePointForSingleStep) {
    const auto points = march(
        "cylindrical",
        "cylindrical",
        R"({"r": 14.3})",
        R"({"r": 14.0})",
        R"({"theta": 90.0, "phi": 0.0, "d": [0.0, 0.0, 0.0]})",
        R"({"theta": 90.0, "phi": 60.0, "d": [0.0, 0.0, 0.0]})",
        1,
        1e-6
    );

    ASSERT_EQ(points.size(), 1);
    ASSERT_EQ(points[0].size(), 3);
}
