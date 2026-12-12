// Exercise the config-only plugin directly. No save command may report success.
#include "../data_output.cpp"

int main() {
    DataOutput sink(nullptr, "output");
    for (const char* command : {R"({"command":"save"})",
                                R"({"command":"save","$origin":"replay"})"}) {
        if (sink.exchange(command).find("not_implemented") == std::string::npos) return 1;
    }
    return 0;
}
