#pragma once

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
