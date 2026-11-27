-- Which screening playbook the call used, as "<role>:<level>" (packages/core/src/playbooks.ts).
alter table public.calls add column playbook text;
