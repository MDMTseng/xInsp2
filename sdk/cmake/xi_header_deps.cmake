# xi_header_deps.cmake: header dependency tracking that does not depend on the compiler's
# language or the console's codepage.
#
# Include it after project() and after any CMAKE_<LANG>_COMPILER_LAUNCHER is set, before
# the first target. Only cl.exe with a Ninja generator needs it (xi_showincludes.cpp says
# why); it does nothing otherwise.

if(MSVC AND CMAKE_GENERATOR MATCHES "Ninja" AND CMAKE_CXX_COMPILER_ID STREQUAL "MSVC")
    set(_xi_src "${CMAKE_CURRENT_LIST_DIR}/xi_showincludes.cpp")
    file(SHA256 "${_xi_src}" _xi_hash)
    string(SUBSTRING "${_xi_hash}" 0 12 _xi_hash)
    # A new name for a new source: the old one may be running.
    set(XI_SHOWINCLUDES "${CMAKE_BINARY_DIR}/CMakeFiles/xi_showincludes-${_xi_hash}.exe")
    if(NOT EXISTS "${XI_SHOWINCLUDES}")
        try_compile(_xi_ok "${CMAKE_BINARY_DIR}/CMakeFiles/xi_showincludes" "${_xi_src}"
            OUTPUT_VARIABLE _xi_log
            COPY_FILE "${XI_SHOWINCLUDES}")
        unset(_xi_ok CACHE)
        if(NOT EXISTS "${XI_SHOWINCLUDES}")
            message(FATAL_ERROR "xInsp2: cannot build ${_xi_src}; without it an edited header "
                                "would not rebuild what includes it:\n${_xi_log}")
        endif()
    endif()
    foreach(_xi_lang C CXX)
        if(NOT "${CMAKE_${_xi_lang}_COMPILER_LAUNCHER}" MATCHES "xi_showincludes")
            set(CMAKE_${_xi_lang}_COMPILER_LAUNCHER "${XI_SHOWINCLUDES}" ${CMAKE_${_xi_lang}_COMPILER_LAUNCHER})
        endif()
        set(CMAKE_${_xi_lang}_CL_SHOWINCLUDES_PREFIX "Note: including file: ")
    endforeach()
    set(CMAKE_CL_SHOWINCLUDES_PREFIX "Note: including file: ")   # CMake < 3.26
endif()
