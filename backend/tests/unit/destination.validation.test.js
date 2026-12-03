const { test } = require("node:test");
const assert = require("node:assert/strict");
const { validateCreate } = require("../../src/modules/destinations/destination.validation");

const destination = { name: "Bandarban", slug: "bandarban" };

test("destination coordinates accept valid numeric form values", () => {
  const { errors, value } = validateCreate({
    ...destination,
    latitude: "22.1953",
    longitude: "92.2183",
  });

  assert.deepEqual(errors, []);
  assert.equal(value.latitude, 22.1953);
  assert.equal(value.longitude, 92.2183);
});

test("destination coordinates may both be omitted", () => {
  const { errors, value } = validateCreate(destination);

  assert.deepEqual(errors, []);
  assert.equal(value.latitude, null);
  assert.equal(value.longitude, null);
});

test("destination coordinates must be in range and supplied as a pair", () => {
  const outOfRange = validateCreate({
    ...destination,
    latitude: "91",
    longitude: "92",
  });
  const incomplete = validateCreate({
    ...destination,
    latitude: "22.1953",
  });

  assert.ok(outOfRange.errors.some((error) => error.includes("latitude must be between")));
  assert.ok(incomplete.errors.includes("latitude and longitude must both be provided"));
});
