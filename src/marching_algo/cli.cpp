#include <string>
#include <iostream>
#include "../include/marching_algo.hpp"

int main(){
    std::string profile_A = "cylindrical";
    std::string profile_B = "cylindrical";
    std::string params_A = "{\"r\": 14.3}";
    std::string params_B = "{\"r\": 14.3}";
    std::string params_transform_A = "{\"theta\": 90.0, \"phi\": 0.0, \"d\": [0.0, 0.0, 0.0]}";
		std::string params_transform_B = "{\"theta\": 90.0, \"phi\": 60.0, \"d\": [0.0, 0.0, 0.0]}";

    march(
        profile_A,
        profile_B,
        params_A,
        params_B,
				params_transform_A,
        params_transform_B,
        20000,
        1e-9
    );

    return 0;
}
