#include <autodiff/forward/real.hpp>
#include <autodiff/forward/real/eigen.hpp>

#include "include/params.hpp"

constexpr double pi = 3.1415926535;

autodiff::Array3real transform(autodiff::Array3real& x, TransformParams& p){
    double theta = p.theta * pi / 180.0;
    double phi = p.phi * pi / 180.0;

    autodiff::real xp = cos(theta)*cos(phi)*(x[0] - p.d[0]) - cos(theta)*sin(phi)*(x[2] - p.d[2]) + sin(theta)*(x[1]-p.d[1]);
    autodiff::real yp = -sin(theta)*cos(phi)*(x[0] - p.d[0]) + sin(theta)*sin(phi)*(x[2] - p.d[2]) + cos(theta)*(x[1]-p.d[1]);
    autodiff::real zp = sin(phi)*(x[0] - p.d[0]) + cos(phi)*(x[2] - p.d[2]);

    autodiff::Array3real transformed(xp, yp, zp); 
    return transformed;
}

autodiff::real f_cylinder(autodiff::Array3real& x, CylinderParams& p, TransformParams& t)
{
    autodiff::Array3real xt = transform(x, t);
    return xt[0]*xt[0] + xt[2]*xt[2] - p.r*p.r;
}

autodiff::real f_ovalized_cylinder(autodiff::Array3real& x, OvalizedCylinderParams& p,  TransformParams& t)
{
    autodiff::Array3real xt = transform(x, t);
    return xt[0]*xt[0] / (p.a*p.a) + xt[2]*xt[2] / (p.b*p.b) - 1.0;

}

autodiff::real f_tapered_cylinder(autodiff::Array3real& x, TaperedCylinderParams& p, TransformParams& t)
{
    autodiff::Array3real xt = transform(x, t);

    if(x[1] < 0){
        return xt[0]*xt[0] + xt[2]*xt[2] - p.r_bot*p.r_bot;
    }else if(x[1] >= 0 && x[1] < p.l_taper){
        return xt[0]*xt[0] + xt[2]*xt[2] - (p.r_bot + (p.r_top - p.r_bot)*xt[1]/p.l_taper)*(p.r_bot + (p.r_top - p.r_bot)*xt[1]/p.l_taper);
    }else{
        return xt[0]*xt[0] + xt[2]*xt[2] - p.r_top*p.r_top;
    }

}