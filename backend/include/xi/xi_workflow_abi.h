/*
 * xi_workflow_abi.h — the OPTIONAL script-DLL workflow table export
 * (production-ready-core.md §1.2, P2b-1; reference/c-abi.md §6.3).
 *
 * A script that declares workflows with XI_WORKFLOW (xi_workflow.hpp) exports
 *
 *     const xi_wf_table* xi_script_workflows(void);
 *
 * The host resolves it at load (optional: absent = the script is the single
 * workflow `main`, driven by xi_inspect_entry[_tv] as before). The table and
 * every string it points at live in the script DLL's static storage and stay
 * valid until the DLL is unloaded; the host copies what it keeps.
 *
 * Types are the generic pack-plane entry types only (no domain types). The
 * host checks a workflow's declared inputs against the incoming pack ONCE,
 * before the entry runs, and its declared outputs against the reply pack once,
 * after it returns. A violation is the run outcome XI_SYS_BAD_IO (-999006).
 *
 * Plain C: shared by the script SDK (xi_workflow.hpp) and the host parser
 * (xi_workflow_table.hpp). Additive script export: no ABI version bump.
 */
#ifndef XI_WORKFLOW_ABI_H
#define XI_WORKFLOW_ABI_H

#include <stdint.h>

#include "xi_abi.h"   /* xi_pack_handle */

#ifdef __cplusplus
extern "C" {
#endif

struct xi_trigger_view;   /* xi_use.hpp */

/* Table layout version (bump only on a breaking struct change). */
#define XI_WF_TABLE_VERSION 1

/* Declared I/O types: the generic pack entry types. */
enum {
    XI_WF_T_IMAGE = 1,   /* blob entry ("xi/image" convention)        -> XI_PACK_TAG_BLOB */
    XI_WF_T_JSON  = 2,   /* nested canonical value or JSON text       -> MP or STR        */
    XI_WF_T_STR   = 3,   /*                                           -> STR              */
    XI_WF_T_I64   = 4,   /*                                           -> I64              */
    XI_WF_T_F64   = 5,   /* a number: F64 or I64                      -> F64 | I64        */
    XI_WF_T_BOOL  = 6,   /*                                           -> BOOL             */
    XI_WF_T_BYTES = 7,   /*                                           -> BIN              */
    XI_WF_T_BLOB  = 8    /* any self-describing blob                  -> BLOB             */
};

enum { XI_WF_DIR_IN = 0, XI_WF_DIR_OUT = 1 };

typedef struct xi_wf_io {
    int32_t     dir;           /* XI_WF_DIR_* */
    int32_t     type;          /* XI_WF_T_* */
    const char* key;           /* pack key */
    const char* default_json;  /* inputs only: NULL = required; else the default (JSON text) */
} xi_wf_io;

/* Run one workflow. `tv` is the same view xi_inspect_entry_tv receives (its
 * `pack` is the workflow's input pack, already I/O-checked by the host). On
 * return `*out` is a sealed reply pack the HOST now owns (one ref), or
 * XI_PACK_NULL when the workflow wrote nothing. Returns 0. */
typedef int32_t (*xi_wf_entry_fn)(const struct xi_trigger_view* tv, int32_t frame,
                                  xi_pack_handle* out);

typedef struct xi_wf_desc {
    const char*     name;
    const xi_wf_io* io;
    int32_t         n_io;
    int32_t         _pad;
    xi_wf_entry_fn  fn;
} xi_wf_desc;

typedef struct xi_wf_table {
    int32_t           version;   /* XI_WF_TABLE_VERSION */
    int32_t           count;
    const xi_wf_desc* items;
} xi_wf_table;

typedef const xi_wf_table* (*xi_script_workflows_fn)(void);

#ifdef __cplusplus
}
#endif

#endif /* XI_WORKFLOW_ABI_H */
