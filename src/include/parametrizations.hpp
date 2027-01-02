#pragma once

#include <variant>
#include <autodiff/forward/real.hpp>
#include <autodiff/forward/real/eigen.hpp>

constexpr double pi = 3.1415926535;

struct CylinderParams {
    double r;
};

struct OvalizedCylinderParams {
    double a;
    double b;
};

struct TaperedCylinderParams {
    double r_top;
    double r_bot;
    double l_taper;
};

struct TransformParams {
    double theta = 0.0;
    double phi = 0.0;
    double d[3] = {0.0, 0.0, 0.0};
};

using Params = std::variant<
    CylinderParams,
    OvalizedCylinderParams,
    TaperedCylinderParams
>;

autodiff::real f_cylinder(autodiff::Array3real& x, CylinderParams& p, TransformParams& t);
autodiff::real f_ovalized_cylinder(autodiff::Array3real& x, OvalizedCylinderParams& p,  TransformParams& t);
autodiff::real f_tapered_cylinder(autodiff::Array3real& x, TaperedCylinderParams& p, TransformParams& t);
