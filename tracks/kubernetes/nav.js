/* Kubernetes, Argo CD & Kustomize operations track: metadata + topic order.
   Topic pages live in ./topics/<file>. Order here = reading order (prev/next follow it).
   n is a string ("1.2" = section 1, page 2) and matches the scenario numbers inside the pages. */
window.ACADEMY_TRACKS = window.ACADEMY_TRACKS || {};
window.ACADEMY_TRACKS["kubernetes"] = {
  id: "kubernetes",
  title: "Kubernetes Operations",
  subtitle: "Kubernetes · Argo CD · Kustomize",
  logo: "K8s",
  color: "linear-gradient(135deg, #326ce5, #0b7a86)",
  /* Downloadable resources shown in the track's Resources section. */
  resources: [
    { title: "Kubernetes, Argo CD & Kustomize Quick Guide",
      desc: "Start here. Short summaries and commands only, in simple English: what the problem means, how to check it, how to fix it. Covers beginner and advanced scenarios, emergency playbooks and a safety checklist.",
      file: "resources/kubernetes-quick-guide.pdf", type: "PDF", size: "0.9 MB", pages: 48, updated: "2026-12-30" },
    { title: "Kubernetes Troubleshooting & Administration Handbook",
      desc: "The complete knowledge base in one PDF: Kubernetes, Argo CD and Kustomize scenarios, procedures, playbooks, decision trees, command references and the production safety checklist. Clickable contents and cross-links.",
      file: "resources/kubernetes-operations-handbook.pdf", type: "PDF", size: "8.6 MB", pages: 379, updated: "2026-12-30" }
  ],
  stages: [
    {
      stage: "Section 1 · Kubernetes Cluster", cls: "s-beginner",
      blurb: "Cluster administration, infrastructure, workloads, networking, storage, security and control-plane troubleshooting",
      topics: [
        { n: "1.1", file: "1-1-cluster-health-control-plane.html", title: "Cluster Health & Control Plane", desc: "Health baselines, API server, controller manager, scheduler, etcd quorum, node registration, version skew, certificates and kubeconfig.", out: "Restore a failing control plane" },
        { n: "1.2", file: "1-2-node-troubleshooting.html", title: "Node-Level Troubleshooting", desc: "NotReady, resource pressure, kubelet and containerd failures, drains, maintenance, joins and Linux diagnostics.", out: "Diagnose and recover any node" },
        { n: "1.3", file: "1-3-pod-workload-troubleshooting.html", title: "Pod & Workload Troubleshooting", desc: "Every common pod failure state plus Deployments, StatefulSets, DaemonSets, Jobs, scheduling and resource limits.", out: "Fix any failing workload" },
        { n: "1.4", file: "1-4-networking.html", title: "Kubernetes Networking", desc: "CoreDNS, Services, NodePort, LoadBalancer, Ingress, NetworkPolicy, CNI, MTU, routing and egress.", out: "Isolate a network fault by layer" },
        { n: "1.5", file: "1-5-storage.html", title: "Storage & Persistent Volumes", desc: "PVC binding, StorageClass, CSI drivers, mounts, attachments, access modes, capacity and expansion.", out: "Recover storage without data loss" },
        { n: "1.6", file: "1-6-security-access.html", title: "Security & Access Management", desc: "RBAC, ServiceAccounts, Secrets, Pod Security Admission, SecurityContext, TLS, audit logs and admission webhooks.", out: "Resolve access failures safely" },
        { n: "1.7", file: "1-7-resource-performance.html", title: "Resource & Performance Troubleshooting", desc: "Utilization, throttling, leaks, OOM, capacity, HPA, VPA, Cluster Autoscaler, API server and etcd performance.", out: "Find the real bottleneck" },
        { n: "1.8", file: "1-8-maintenance-disaster-recovery.html", title: "Cluster Maintenance & Disaster Recovery", desc: "Upgrades, etcd snapshots and restore, certificate rotation, node replacement, namespace cleanup and graceful shutdown.", out: "Recover a cluster from backup" },
        { n: "1.9", file: "1-9-incident-techniques-command-reference.html", title: "Cross-Layer Incident Techniques & Command Reference", desc: "Application to cluster debugging, events, log correlation, ownership conflicts, rollback, zero-downtime techniques and the full command reference.", out: "Run a cross-layer investigation" }
      ]
    },
    {
      stage: "Section 2 · Argo CD", cls: "s-intermediate",
      blurb: "Enterprise GitOps operations: health, synchronization, repositories, access, multi-cluster delivery and production administration",
      topics: [
        { n: "2.1", file: "2-1-architecture-health.html", title: "Argo CD Architecture & Health", desc: "Components, request flow, installation verification and health checks for every Argo CD service.", out: "Prove Argo CD itself is healthy" },
        { n: "2.2", file: "2-2-application-synchronization.html", title: "Application Synchronization Issues", desc: "OutOfSync, SyncFailed, Unknown, Degraded, Progressing, prune, self-heal, waves, hooks, retry and rollback.", out: "Return any application to Synced and Healthy" },
        { n: "2.3", file: "2-3-git-repository-connectivity.html", title: "Git Repository Connectivity", desc: "HTTPS and SSH authentication, fetch and clone errors, revision resolution, private GitHub and webhooks.", out: "Restore repository access" },
        { n: "2.4", file: "2-4-kustomize-integration.html", title: "Kustomize Integration with Argo CD", desc: "Build failures, overlays, paths, remote bases, versions and build options inside the repo server.", out: "Reproduce repo-server builds locally" },
        { n: "2.5", file: "2-5-controller-repo-server.html", title: "Application Controller & Repo Server", desc: "Repo server crashes, controller failures, manifest generation, Redis, reconciliation latency, cache and gRPC.", out: "Stabilize Argo CD under load" },
        { n: "2.6", file: "2-6-access-security.html", title: "Argo CD Access & Security", desc: "Login, admin reset, SSO, RBAC, AppProject restrictions, cluster credentials and TLS.", out: "Fix access without weakening security" },
        { n: "2.7", file: "2-7-cluster-registration-deployment.html", title: "Cluster Registration & Deployment", desc: "Adding and removing clusters, destinations, ownership conflicts, resource tracking and multi-cluster delivery.", out: "Operate multi-cluster GitOps" },
        { n: "2.8", file: "2-8-production-administration.html", title: "Argo CD Production Administration", desc: "Backup, high availability, scaling, monitoring, notifications, disaster recovery, upgrades and incident investigation.", out: "Run Argo CD as a tier-1 service" },
        { n: "2.9", file: "2-9-incident-techniques-command-reference.html", title: "Argo CD Incident Techniques & Command Reference", desc: "GitOps fault isolation, freezing reconciliation safely, emergency changes and the Argo CD command reference.", out: "Contain a GitOps incident" }
      ]
    },
    {
      stage: "Section 3 · Kustomize", cls: "s-advanced",
      blurb: "Configuration management: builds, overlays, patches, generators, advanced features and pipeline integration",
      topics: [
        { n: "3.1", file: "3-1-fundamentals.html", title: "Kustomize Fundamentals", desc: "Architecture, bases and overlays, kustomization.yaml, transformations, the CLI and kubectl versus standalone.", out: "Reason about any Kustomize build" },
        { n: "3.2", file: "3-2-build-manifest-generation.html", title: "Build & Manifest Generation Issues", desc: "Missing files, invalid YAML, duplicate IDs, accumulation errors, load restrictions, remotes, versions and deprecated fields.", out: "Read and fix any build error" },
        { n: "3.3", file: "3-3-base-overlay.html", title: "Base & Overlay Troubleshooting", desc: "Base references, relative paths, environment overlays, nesting, inheritance and conflicts.", out: "Structure overlays that do not break" },
        { n: "3.4", file: "3-4-patches-transformations.html", title: "Patches & Transformations", desc: "Strategic merge, JSON 6902, targets, namespace, names, labels, images and replicas.", out: "Write patches that hit their target" },
        { n: "3.5", file: "3-5-configmaps-secrets.html", title: "ConfigMaps & Secrets", desc: "Generators, hash suffixes, references, environment variables, generator options and secret management.", out: "Roll out configuration predictably" },
        { n: "3.6", file: "3-6-advanced-administration.html", title: "Advanced Kustomize Administration", desc: "Components, replacements, vars migration, Helm, remote bases, plugins, reproducibility, validation, Argo CD and CI/CD.", out: "Run Kustomize at enterprise scale" },
        { n: "3.7", file: "3-7-incident-techniques-command-reference.html", title: "Kustomize Incident Techniques & Command Reference", desc: "Render diffing, tracing a value to its layer, rollback and the Kustomize command reference.", out: "Trace any rendered value to its source" }
      ]
    },
    {
      stage: "Incident Toolkit", cls: "s-consultant",
      blurb: "Quick reference, production incident playbooks, decision trees and the production safety checklist",
      topics: [
        { n: "4", file: "4-quick-reference.html", title: "Quick Reference: Most Used Administrator Commands", desc: "The commands used most during incidents, by task, with risk level.", out: "Find the right command in seconds" },
        { n: "5", file: "5-incident-playbooks.html", title: "Production Incident Troubleshooting Playbooks", desc: "Time-boxed playbooks for the incidents that page you at 3 a.m.", out: "Lead a production incident" },
        { n: "6", file: "6-decision-trees.html", title: "Troubleshooting Decision Trees", desc: "Visual decision trees that lead from symptom to the right scenario.", out: "Choose the next check quickly" },
        { n: "7", file: "7-production-safety-checklist.html", title: "Production Safety Checklist", desc: "Pre-change, during-change and post-change controls, destructive command rules and backup requirements.", out: "Change production without surprises" }
      ]
    }
  ]
};
