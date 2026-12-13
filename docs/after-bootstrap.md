# Account administration after bootstrap

The production application roles and service roles are independent of the bootstrap role.
The bootstrap role no longer has a standing administrator policy. Its trust relationship is retained for controlled maintenance. The one-time provisioning workflow is retired.

Before running any of the five manual bootstrap, runtime-secret or legacy web workflows, review the exact plan and authorize only the resource-specific actions required for that task. Without a temporary grant those jobs will fail. Allow only the reviewed main revision, validate the normal service checks afterwards and remove the temporary grant even if the job fails. Never add a permanent admin policy or store static AWS keys in the repository.

Keep account inventory and billing output private. Daily account review is independent of these jobs. No infrastructure deployment is needed to run it.
