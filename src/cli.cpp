#include <string>
#include <iostream>
#include "marching_algo.cpp"

int main(){
    std::string profile_A = "cylindrical";
    std::string profile_B = "cylindrical";
    std::string params_A = "{\"r\": 14.3}";
    std::string params_B = "{\"r\": 14.2999}";
    std::string params_transform = "{\"theta\": 90.0, \"phi\": 0.0, \"d\": [0.0, 0.0, 0.0]}";

    march(
        profile_A,
        profile_B,
        params_A,
        params_B,
        params_transform,
        20000,
        1e-9
    );

    return 0;
}