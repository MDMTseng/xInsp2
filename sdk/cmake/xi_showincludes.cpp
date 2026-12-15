// xi_showincludes.cpp: compiler launcher that makes header dependencies work in every
// compiler language and console codepage (xi_header_deps.cmake builds and installs it).
//
// Ninja learns which headers an object depends on from `cl /showIncludes`: a line that
// starts with ONE fixed byte string, taken by CMake at configure time. cl translates that
// text and writes it in the console's codepage, so a tree configured in one console and
// built in another records NO headers: editing a header rebuilds nothing, silently.
//
// Runs its arguments as a command and passes the output on, with the beginning of every
// include line replaced by the English text. An include line is recognised by its form,
// `<text>: <text>: <path of an existing file>`; the first one teaches the prefix.

#define NOMINMAX
#define WIN32_LEAN_AND_MEAN
#include <windows.h>

#include <cstdio>
#include <string>

static const char kPrefix[] = "Note: including file: ";

static bool is_file(const std::string& p) {
    const DWORD a = GetFileAttributesA(p.c_str());
    return a != INVALID_FILE_ATTRIBUTES && !(a & FILE_ATTRIBUTE_DIRECTORY);
}

// Where the path's indentation starts, or npos: not an include line. `learned` = the
// translated prefix once it is known.
static size_t include_at(const std::string& line, std::string& learned) {
    if (!learned.empty()) return line.compare(0, learned.size(), learned) == 0 ? learned.size() : std::string::npos;
    // The last ": " followed by a path. A drive's own colon has no space after it.
    for (size_t at = line.rfind(": "); at != std::string::npos && at; at = line.rfind(": ", at - 1)) {
        const size_t path = line.find_first_not_of(' ', at + 1);
        if (path == std::string::npos || !is_file(line.substr(path))) continue;
        if (line.find(':') == at) return std::string::npos;   // one colon only: not cl's form
        learned = line.substr(0, at + 2);
        return at + 2;
    }
    return std::string::npos;
}

int wmain() {
    // The rest of our own command line, unchanged: quoting stays the caller's.
    const wchar_t* c = GetCommandLineW();
    if (*c == L'"') { for (++c; *c && *c != L'"'; ++c) {} if (*c) ++c; }
    else while (*c && *c != L' ' && *c != L'\t') ++c;
    while (*c == L' ' || *c == L'\t') ++c;
    std::wstring cmd = c;
    if (cmd.empty()) { std::fprintf(stderr, "xi_showincludes: no command\n"); return 2; }

    SECURITY_ATTRIBUTES sa{sizeof sa, nullptr, TRUE};
    HANDLE rd = nullptr, wr = nullptr;
    if (!CreatePipe(&rd, &wr, &sa, 1 << 16)) return 2;
    SetHandleInformation(rd, HANDLE_FLAG_INHERIT, 0);
    STARTUPINFOW si{};
    si.cb = sizeof si;
    si.dwFlags = STARTF_USESTDHANDLES;
    si.hStdInput = GetStdHandle(STD_INPUT_HANDLE);
    si.hStdOutput = wr;
    si.hStdError = GetStdHandle(STD_ERROR_HANDLE);
    PROCESS_INFORMATION pi{};
    if (!CreateProcessW(nullptr, &cmd[0], nullptr, nullptr, TRUE, 0, nullptr, nullptr, &si, &pi)) {
        std::fprintf(stderr, "xi_showincludes: cannot run the compiler (error %lu)\n", GetLastError());
        return 2;
    }
    CloseHandle(wr);
    CloseHandle(pi.hThread);

    const HANDLE out = GetStdHandle(STD_OUTPUT_HANDLE);
    auto write = [&](const std::string& s) {
        DWORD n = 0;
        for (size_t at = 0; at < s.size(); at += n)
            if (!WriteFile(out, s.data() + at, (DWORD)(s.size() - at), &n, nullptr) || !n) return;
    };
    std::string buf, send, learned;
    auto line = [&](std::string l) {
        std::string eol;
        while (!l.empty() && (l.back() == '\n' || l.back() == '\r')) { eol.insert(eol.begin(), l.back()); l.pop_back(); }
        const size_t at = include_at(l, learned);
        send += (at == std::string::npos ? l : kPrefix + l.substr(at)) + eol;
    };
    char block[1 << 16];
    for (DWORD n = 0; ReadFile(rd, block, sizeof block, &n, nullptr) && n;) {
        buf.append(block, n);
        size_t from = 0;
        for (size_t nl; (nl = buf.find('\n', from)) != std::string::npos; from = nl + 1)
            line(buf.substr(from, nl + 1 - from));
        buf.erase(0, from);
        write(send);
        send.clear();
    }
    if (!buf.empty()) { line(buf); write(send); }
    WaitForSingleObject(pi.hProcess, INFINITE);
    DWORD code = 2;
    GetExitCodeProcess(pi.hProcess, &code);
    return (int)code;
}
