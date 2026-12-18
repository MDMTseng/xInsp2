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
    XI_WF_T_F64   = 5,   /* (an I64 entry is NOT an f64)              -> F64              */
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
typedef int32_t (*xi_wf_entry_fn)(const struct xi_trigger_view* tv, int64_t frame,  /* v13: int64 */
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

/* ---- xi::workflow(name).call / call_async (P2b-3) --------------------------
 * The host table behind the script-side API in xi_workflow.hpp, handed to the
 * script once per load through the OPTIONAL export
 * xi_script_set_workflow_calls(const xi_wf_calls*). */

/* Outcome codes of ONE CALL. 0 = ok. The first two reuse the run-result system
 * codes; the rest exist only on a call result, never on a run_result. */
enum {
    XI_WF_CALL_OK           = 0,
    XI_WF_CALL_CRASHED      = -999002,   /* the callee crashed or threw (= XI_SYS_CRASHED) */
    XI_WF_CALL_BAD_IO       = -999006,   /* declared I/O violated (= XI_SYS_BAD_IO)        */
    XI_WF_CALL_NOT_DECLARED = -999101,   /* no such XI_WORKFLOW in the active script       */
    XI_WF_CALL_CYCLE        = -999102,   /* the callee is already on this call chain       */
    XI_WF_CALL_CANCELLED    = -999103,   /* cancelled before it produced its outputs (or it declares none) */
    XI_WF_CALL_NO_RUN       = -999104,   /* called outside a live run (or an older host)   */
    XI_WF_CALL_QUEUE_FULL   = -999105,   /* call_async refused: too many unfinished calls  */
    XI_WF_CALL_FAULT_INPUT  = -999106    /* the input is a fault pack: the callee never ran */
};

/* Result of one call. Strings are BORROWED for the sink call; `out` (the sealed
 * reply; XI_PACK_NULL when nothing was written or the call failed, except
 * FAULT_INPUT: the input's fault, one hop on) passes to the sink, which owns that
 * one ref. */
typedef struct xi_wf_call_result {
    int32_t        code;           /* XI_WF_CALL_* */
    int32_t        has_verdict;    /* the callee called xi::result() */
    int32_t        verdict;        /* ... with this code */
    int32_t        _pad;
    const char*    reason;         /* "" when ok; e.g. "missing_input:img" */
    const char*    verdict_msg;
    xi_pack_handle out;
} xi_wf_call_result;
typedef void (*xi_wf_result_sink)(void* user, const xi_wf_call_result* r);

/* Async entry shim, implemented by the script: install `cancel_token` (a
 * xi::CancelToken*) as this thread's token, run body(arg), restore. */
typedef void (*xi_wf_task_enter)(void* cancel_token, void (*body)(void*), void* arg);

typedef struct xi_wf_calls {
    int32_t version;               /* 1; later members are appended */
    int32_t _pad;
    /* Synchronous: runs on the calling thread; `sink` is called once before it returns. */
    void  (*call)(const char* name, xi_pack_handle in, xi_wf_result_sink sink, void* user);
    /* Asynchronous: returns a task (never NULL; a refused call is a finished task).
     * Never runs the callee on the calling thread. */
    void* (*start)(const char* name, xi_pack_handle in, xi_wf_task_enter enter);
    /* Wait for the task and take its result (call once per task). A task no pool
     * worker has started yet runs on THIS thread. */
    void  (*get)(void* task, xi_wf_result_sink sink, void* user);
    /* Does not wait for a running call. Polling makes progress: see CallPool::ready. */
    int32_t (*ready)(void* task);
    void  (*cancel)(void* task);   /* this call (and what it called) only; never blocks */
    void  (*release)(void* task);  /* drops the handle; cancels an unfinished task */
} xi_wf_calls;
typedef void (*xi_script_set_workflow_calls_fn)(const xi_wf_calls* calls);

#ifdef __cplusplus
}
#endif

#endif /* XI_WORKFLOW_ABI_H */
