// A plugin without an xi.pack@1 door.
#include <xi/xi_abi.hpp>

class TruthNoDoor : public xi::Plugin {
public:
    using xi::Plugin::Plugin;
};
XI_PLUGIN_IMPL(TruthNoDoor)
