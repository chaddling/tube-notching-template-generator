#include <vector>
#include <variant>
#include <Eigen/Dense>
#include <nlohmann/json.hpp>
#include <iostream>
#include <fstream>

#ifdef __EMSCRIPTEN__
    #include <emscripten/bind.h>
#endif

#include "parametrizations.cpp"
#include "include/surfaces.hpp"

using Point = std::vector<double>;
using Points = std::vector<Point>;

using Params = std::variant<
    CylinderParams,
    OvalizedCylinderParams,
    TaperedCylinderParams
>;

using SurfacePtr = std::unique_ptr<ISurface>;

SurfacePtr make_surface_impl(CylinderParams& p, TransformParams& t){
    return std::make_unique<Surface<CylinderParams>>(f_cylinder, p, t);
}

SurfacePtr make_surface_impl(OvalizedCylinderParams& p, TransformParams& t){
    return std::make_unique<Surface<OvalizedCylinderParams>>(f_ovalized_cylinder, p, t);
}

SurfacePtr make_surface_impl(TaperedCylinderParams& p, TransformParams& t){
    return std::make_unique<Surface<TaperedCylinderParams>>(f_tapered_cylinder, p, t);
}

SurfacePtr make_surface(Params params, TransformParams& t) {
    return std::visit(
        [&t](auto& p) -> SurfacePtr {
            return make_surface_impl(p, t);
        },
        params
    );
}

template<typename T>
bool within_tol(T& p, T& q, double tol){
    Eigen::Vector3d x;
    Eigen::Vector3d y;

    x << (double) p[0], (double) p[1], (double) p[2];
    y << (double) q[0], (double) q[1], (double) q[2];

    return (x-y).norm() <= tol;
}

void correct_step(autodiff::Array3real& p, SurfacePtr& A, SurfacePtr& B){
    auto [f, grad_f] = A->forward(p);
    auto [g, grad_g] = B->forward(p);

    Eigen::Vector3d g_f = grad_f.cast<double>();
    Eigen::Vector3d g_g = grad_g.cast<double>();

    Eigen::Matrix<autodiff::real, 2, 3> J;
    J.row(0) = grad_f;
    J.row(1) = grad_g;

    Eigen::Vector2d F(f, g);
    autodiff::Array3real delta = -J.transpose() * (J * J.transpose()).inverse() * F;

    p += delta;
}

void correct(autodiff::Array3real& p,  SurfacePtr& A, SurfacePtr& B, double tol){
    bool converged = false;
    autodiff::Array3real q;
    do {
        q = p;
        correct_step(p, A, B);

        if(within_tol<autodiff::Array3real>(p, q, tol)){
            converged = true;
        }

    }while(!converged);

};

void predict(autodiff::Array3real& p,  SurfacePtr& A, SurfacePtr& B, double s){
    auto [f, grad_f] = A->forward(p);
    auto [g, grad_g] = B->forward(p);

    Eigen::Vector3d g_f = grad_f.cast<double>();
    Eigen::Vector3d g_g = grad_g.cast<double>();

    g_f.normalize();
    g_g.normalize();

    Eigen::Vector3d t = g_f.cross(g_g);
    t.normalize();

    autodiff::Array3real delta(s*t);
    p += delta;
};

Params init_params(std::string profile, std::string params, double eps=0.0) {
    using nlohmann::json;

    json p = json::parse(params);

		// Subtract a tiny value (1e-4) avoids singularities
		if(profile == "cylindrical"){
        return CylinderParams{(double) p["r"]-eps};
    }else if (profile == "ovalized"){
        return OvalizedCylinderParams{(double) p["a"]-eps, (double) p["b"]-eps};
    }else if (profile == "tapered"){
        return TaperedCylinderParams{(double) p["r_top"]-eps, (double) p["r_bot"]-eps, p["l_taper"]};
    }
};

Points march(
    std::string profile_A,
    std::string profile_B,
    std::string params_A,
    std::string params_B,
		std::string params_transform_A,
    std::string params_transform_B,
    int steps,
    double tol=1e-9
){
    using nlohmann::json;

    double predict_stepsize = 0.01;
		double eps = 1e-4;
    Params p_A = init_params(profile_A, params_A);
    Params p_B = init_params(profile_B, params_B, eps);

    json j_A = json::parse(params_transform_A);
    TransformParams t_A = TransformParams{j_A["theta"], j_A["phi"], {j_A["d"][0], j_A["d"][1], j_A["d"][2]}};

    json j_B = json::parse(params_transform_B);
    TransformParams t_B = TransformParams{j_B["theta"], j_B["phi"], {j_B["d"][0], j_B["d"][1], j_B["d"][2]}};

    auto surface_A = make_surface(p_A, t_A);
    auto surface_B = make_surface(p_B, t_B);

		// If there are two branches, will give the one at +x
		double INIT = 10.0;
    autodiff::Array3real p(INIT, -INIT, 0);

    correct(p, surface_A, surface_B, tol);

		Point x(3);
    Point x0(3);
    Points pts;
    int i = 0;
    bool closed = false;

    do{
        predict(p, surface_A, surface_B, predict_stepsize);
        correct(p, surface_A, surface_B, tol);

        x[0] = (double) p[0];
        x[1] = (double) p[1];
        x[2] = (double) p[2];
        pts.push_back(x);

        if(i==0){
            x0 = x;
        }else{
            closed = within_tol<Point>(x0, x, 5e-3);
        }
        i++;

    }while(i < steps && !closed);

    #ifndef __EMSCRIPTEN__
        std::ofstream outFile("/Users/chaddling/Desktop/scratch/curve.csv");
        if (!outFile.is_open()) {
            std::cerr << "Error: Could not open the file.\n";
        }

        outFile << "x,y,z\n";
        for (const auto& point : pts) {
            outFile << point.at(0) << "," << point.at(1) << "," << point.at(2) << "\n";
        }
        outFile.close();
    #endif

    return pts;
};

#ifdef __EMSCRIPTEN__
    EMSCRIPTEN_BINDINGS(my_module) {
        emscripten::register_vector<double>("DoubleVector");
        emscripten::register_vector<Point>("PointVector");
        emscripten::function("march", &march);
    }
#endif
