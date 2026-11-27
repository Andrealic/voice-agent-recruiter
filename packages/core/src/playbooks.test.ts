import assert from "node:assert/strict";
import { test } from "node:test";
import { levelFor, playbookFor, roleFromTitle } from "./playbooks.ts";

test("roleFromTitle maps common titles", () => {
  const cases: [string, string][] = [
    ["Senior Backend Engineer", "software-engineer"],
    ["Full-Stack Developer", "software-engineer"],
    ["Engineering Manager, Payments", "software-engineer"],
    ["Sviluppatore Java", "software-engineer"],
    ["Solutions Engineer", "generic"],
    ["Sales Engineer", "generic"],
    ["Sales Strategy & Operations Business Partner", "generic"],
    ["Head of Enterprise Sales, Marketplaces", "account-executive"],
    ["Sales Manager, Enterprise, DACH", "account-executive"],
    ["Account Executive, Mid-Market", "account-executive"],
    ["Enterprise Account Manager", "account-executive"],
    ["Senior Product Manager", "product-manager"],
    ["Product Owner", "product-manager"],
    ["Product Marketing Manager", "generic"],
    ["Product Designer", "generic"],
    ["Office Manager", "generic"],
  ];
  for (const [title, role] of cases) assert.equal(roleFromTitle(title), role, title);
});

test("levelFor prefers the job title, then the candidate", () => {
  assert.equal(levelFor("Senior Product Manager", "mid"), "senior");
  assert.equal(levelFor("Product Manager", "mid"), "mid");
  assert.equal(levelFor("Group Product Manager", "senior"), "lead");
  assert.equal(levelFor("Engineering Manager", "senior"), "lead");
  assert.equal(levelFor("Sales Manager", "mid"), "lead");
  assert.equal(levelFor("Junior Developer", "senior"), "junior");
  assert.equal(levelFor("Staff Engineer", "mid"), "senior");
  assert.equal(levelFor("Software Engineer", "intern"), "junior");
  assert.equal(levelFor("Account Executive", "executive"), "lead");
});

test("playbookFor renders every role and level from the markdown files", () => {
  const titles = ["Backend Engineer", "Product Manager", "Account Executive", "Office Manager"];
  for (const title of titles) {
    for (const seniority of ["junior", "mid", "senior", "lead"] as const) {
      const playbook = playbookFor(title, seniority);
      assert.ok(playbook.text.includes("1. "), `${title} ${seniority} has questions`);
      assert.ok(!playbook.text.includes("## "), "headings are stripped");
      assert.ok(!playbook.text.includes("{{"), "no unresolved template variables");
    }
  }
});
