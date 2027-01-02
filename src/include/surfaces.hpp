#include <functional>
#include <autodiff/forward/real.hpp>
#include <autodiff/forward/real/eigen.hpp>

#include "parametrizations.hpp"

class ISurface {
public:
    virtual ~ISurface() = default;
    virtual std::tuple<autodiff::real, autodiff::Array3real> forward(autodiff::Array3real& x) = 0;
};

template <typename T>
class Surface final : public ISurface {
private:
    std::function<autodiff::real(autodiff::Array3real&, T&, TransformParams&)> fn_;
    T params_;
    TransformParams t_params_;

public:
    Surface(std::function<autodiff::real(autodiff::Array3real&, T&, TransformParams&)> fn, T params, TransformParams t_params) : fn_(fn), params_(std::move(params)), t_params_(std::move(t_params)) {};

    std::tuple<autodiff::real, autodiff::Array3real> forward(autodiff::Array3real& x){
        autodiff::real f;
        autodiff::Array3real J;
        gradient(fn_, wrt(x), at(x, params_, t_params_), f, J);

        return {f, J};
    }

};

using SurfacePtr = std::unique_ptr<ISurface>;
