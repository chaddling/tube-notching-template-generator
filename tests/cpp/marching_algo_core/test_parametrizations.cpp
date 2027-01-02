#include <variant>

#include <gtest/gtest.h>

#include "parametrizations.hpp"

TEST(Parametrizations, CylinderAcceptsPointOnSurface) {
    CylinderParams params{5.0};
    TransformParams transform{};
    autodiff::Array3real point(3.0, 0.0, 4.0);

    EXPECT_NEAR(autodiff::val(f_cylinder(point, params, transform)), 0.0, 1e-12);
}

TEST(Parametrizations, OvalizedCylinderAcceptsPointOnSurface) {
    OvalizedCylinderParams params{3.0, 4.0};
    TransformParams transform{};
    autodiff::Array3real point(3.0, 0.0, 0.0);

    EXPECT_NEAR(autodiff::val(f_ovalized_cylinder(point, params, transform)), 0.0, 1e-12);
}

TEST(Parametrizations, TaperedCylinderInterpolatesRadius) {
    TaperedCylinderParams params{4.0, 2.0, 10.0};
    TransformParams transform{};
    autodiff::Array3real point(3.0, 5.0, 0.0);

    EXPECT_NEAR(autodiff::val(f_tapered_cylinder(point, params, transform)), 0.0, 1e-12);
}
