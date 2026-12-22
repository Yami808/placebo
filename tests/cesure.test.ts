import assert from "node:assert/strict";
import { test } from "node:test";
import { couper } from "../client/cesure.ts";
import { MOTS } from "../shared/mots.ts";

test("césure : coupe aux syllabes sans jamais changer les lettres", () => {
  assert.deepEqual(["Anniversaire", "Téléphone", "Champagne", "Jeanne "].map((m) => couper(m).join("|")), ["Anniver-|saire", "Télé-|phone", "Cham-|pagne", "Jeanne "]);
  for (const m of Object.values(MOTS).flat()) assert.equal(couper(m).join("").replaceAll("-", ""), m.replaceAll("-", ""));
});
