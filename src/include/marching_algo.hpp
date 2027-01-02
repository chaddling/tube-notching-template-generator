#pragma once

#include <string>
#include <vector>

using Point = std::vector<double>;
using Points = std::vector<Point>;

Points march(
    std::string profile_A,
    std::string profile_B,
    std::string params_A,
    std::string params_B,
		std::string params_transform_A,
    std::string params_transform_B,
    int steps,
    double tol
);
