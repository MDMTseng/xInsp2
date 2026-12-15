#pragma once
// service_override.hpp — P4a machine base override helpers shared by
// service_cmd_project.cpp and service_cmd_override.cpp (production-ready-core.md §3.1).
#include <optional>
#include <string>

#include <xi/xi_machine_override.hpp>

// What set_instance_def must do for one backend instance under `layer`.
struct OverridePlan {
    std::string apply;                           // the def to hand set_def (effective)
    bool write = false;                          // the override file changes
    std::optional<xi::override_::Override> old;  // the file before (restored on failure)
    xi::override_::Override next;                // the file after (empty patch = deleted)
    std::string project;                         // the project layer after
};

// `def` as a complete def for the instance that runs `live`: what it does not have is sent
// with the plugin's default (xi::override_::complete).
std::string complete_def_(const std::string& name, const std::string& def, const std::string& live);
// plugin.json machine_only of `plugin` (never null).
const std::vector<std::string>& machine_only_keys_(const std::string& plugin);
// Does a project-layer def leave the machine_only keys as they are live? A client that
// sends back the def it read is fine; a changed key is refused (err).
bool machine_only_unchanged_(const std::string& name, const std::string& plugin, const std::string& def, std::string& err);
// Plan a set_instance_def. False (with err) = refuse the request.
bool override_plan_set_def_(const std::string& name, const std::string& plugin, const std::string& layer,
                            const std::string& requested, OverridePlan& plan, std::string& err);
// Plan a rollback to the effective def `target`: the keys the machine override has go
// to its patch, all others to the project layer. `write` false = no override applies.
bool override_plan_rollback_(const std::string& name, const std::string& plugin, const std::string& target,
                             OverridePlan& plan, std::string& err);
// `def`, sent for the project layer, as the plugin must get it: with the machine's keys on top.
// `project`: the project layer it makes, for override_project_live_ when it is live (empty =
// no override applies). False = refuse.
bool override_merge_(const std::string& name, const std::string& plugin, std::string& def, std::optional<std::string>& project,
                     std::string& err);
void override_project_live_(const std::string& name, const std::string& project);
// Write the planned override file (before set_def). False = refuse.
bool override_commit_plan_(const std::string& name, const OverridePlan& plan, std::string& err);
// After set_def: remember the project layer, or restore the old file on failure. False =
// it could not be restored.
bool override_finish_plan_(const std::string& name, const OverridePlan& plan, bool set_def_ok);
// {project, machine, effective[, machine_mismatch]} for get_instance_def {layers:true}.
std::string override_layers_json_(const std::string& name, const std::string& plugin, const std::string& effective);
// create_instance: adopt an override waiting under this name (same plugin).
void override_apply_on_create_(const std::string& name, const std::string& plugin);
bool override_guarded_set_def_(const std::string& name, const std::string& def, std::string& err);
