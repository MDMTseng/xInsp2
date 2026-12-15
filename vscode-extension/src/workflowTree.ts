import * as vscode from 'vscode';
import { workflowDetails, workflowView, type DetailView, type Workflow } from './coreState';

type Node = { kind: 'workflow'; wf: Workflow } | { kind: 'detail'; wf: Workflow; row: DetailView };

const icon = (id: string, color?: string) =>
    new vscode.ThemeIcon(id, color ? new vscode.ThemeColor(color) : undefined);

/** The Workflows view: one row per declared workflow, its I/O, subscriptions and
 *  lanes below it. Texts come from coreState.ts. */
export class WorkflowTreeProvider implements vscode.TreeDataProvider<Node> {
    private changed = new vscode.EventEmitter<void>();
    readonly onDidChangeTreeData = this.changed.event;
    private list: Workflow[] = [];

    update(list: Workflow[]): void {
        this.list = list;
        this.changed.fire();
    }

    getTreeItem(n: Node): vscode.TreeItem {
        if (n.kind === 'workflow') {
            const v = workflowView(n.wf);
            const ti = new vscode.TreeItem(n.wf.name, vscode.TreeItemCollapsibleState.Collapsed);
            ti.id = `wf:${n.wf.name}`;
            ti.iconPath = icon(v.icon, v.color);
            ti.description = v.description;
            ti.tooltip = v.tooltip;
            ti.accessibilityInformation = { label: `${n.wf.name}, ${v.description}` };
            ti.contextValue = 'workflow';
            return ti;
        }
        const ti = new vscode.TreeItem(n.row.label, vscode.TreeItemCollapsibleState.None);
        ti.id = `wf:${n.wf.name}:${n.row.id}`;
        ti.iconPath = icon(n.row.icon, n.row.color);
        ti.description = n.row.description;
        ti.tooltip = `${n.row.label}: ${n.row.description}`;
        return ti;
    }

    getChildren(n?: Node): Node[] {
        if (!n) return this.list.map((wf) => ({ kind: 'workflow', wf }));
        return n.kind === 'workflow' ? workflowDetails(n.wf).map((row) => ({ kind: 'detail', wf: n.wf, row })) : [];
    }
}
