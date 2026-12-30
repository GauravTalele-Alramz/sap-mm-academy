# Kubernetes Operations: Authoring Guide

Handbook for senior administrators in live incidents. **Not text heavy:** commands, tables and short bullets carry the content.

## Files
- Pages: `tracks/kubernetes/topics/<file>`, names, numbers and order in `nav.js`. `n` is a string (`"1.2"` = section 1, page 2).
- Start from `topics/_TEMPLATE.html`. Sidebar, index, pager and gate come from `assets/app.js`.
- Sections: `overview`, `s1` to `sN`, `refs` (all `<section class="chapter" id="...">`).
- PDF: rebuild it after every content change (command below) and update `size`, `pages` and `updated` in `nav.js`.

## Chapter types
| Type | Label | Headings (`<h3>`, in order) |
|---|---|---|
| Scenario | `Scenario 1.2.3` | 1. Symptoms, 2. Possible Root Causes, 3. Diagnostic Commands, 4. Step-by-Step Troubleshooting, 5. Root Cause Identification, 6. Resolution, 7. Verification, 8. Prevention & Best Practices, 9. Production Risk |
| Procedure | `Procedure 1.2.8` | Purpose, Before You Start, Procedure, Verification, Rollback, Production Risk |
| Reference | `Reference 1.9.8` | Free form, table: Command, Purpose, When to Use, Risk Level |

Scenarios and procedures start with badges: difficulty, time, risk, tags.

## Length
Scenario 250 to 400 words, procedure 200 to 350. No paragraph over 2 short sentences. Cut wording, never warnings, rollback steps or version differences.

## Commands
- Diagnostic command: `.code` block, followed directly by `<ul class="cmd-notes">` with Access, What it does, Why run it, When to use it, Expected output, How to interpret.
- The code head says where it runs: Administrator workstation, control-plane node, worker node, Argo CD CLI environment.
- Class badges: `enduser` Read-only, `config` Diagnostic, `md` Modifying, `mandatory` Destructive.
- Every destructive command needs a `callout danger` before it, with the consequence and the backup or rollback.
- Explain a command once, then link to that chapter.

## Accuracy
- Baseline: Kubernetes 1.36 to 1.38, Argo CD 3.4 to 3.6, Kustomize 5.8, etcd 3.6, containerd 2.x.
- Check flags with `--help` and behaviour with upstream docs. Never invent flags, fields, metrics or error texts.
- Mark differences between kubeadm, RKE2 and managed clusters (`callout s4`).
- Do not use: Endpoints, componentstatuses, `etcdctl snapshot restore`, `bases`, `patchesStrategicMerge`, `patchesJson6902`, `commonLabels`, `vars` (except to explain migration).

## Style
Simple English, no em or en dashes, no emojis. Placeholders such as `<namespace>`. Examples: namespace `payments`, Deployment `checkout-api`, StatefulSet `orders-db`, app `checkout-api-prod`.

## Check and build
```bash
S=.claude/skills/academy-track-builder/scripts
python $S/check_topics.py --ids auto tracks/kubernetes/topics/[0-9]*.html
python $S/render_check.py . kubernetes <code>
python $S/build_chapter_pdf.py . kubernetes all tracks/kubernetes/resources/kubernetes-operations-handbook.pdf --portrait --title "Kubernetes Troubleshooting & Administration Handbook"
```
