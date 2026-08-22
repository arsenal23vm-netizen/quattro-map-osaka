import assert from "node:assert/strict";
import test from "node:test";
import { guides, getShopsForGuide } from "@/data/guides";
import { shops } from "@/data/shops";
import { wards } from "@/data/wards";

test("all shops have valid wards and matching addresses", () => {
  const wardMap = new Map<string, string>(wards.map((w) => [w.slug, w.name]));

  for (const shop of shops) {
    assert.ok(shop.name, `shop ${shop.id} missing name`);
    assert.ok(wardMap.has(shop.wardSlug), `shop ${shop.name} has invalid wardSlug ${shop.wardSlug}`);
    assert.equal(shop.ward, wardMap.get(shop.wardSlug), `shop ${shop.name} ward name mismatch`);

    if (shop.address.includes("大阪市")) {
      assert.ok(
        shop.address.includes(shop.ward),
        `shop ${shop.name} address "${shop.address}" should contain ward "${shop.ward}"`,
      );
    }
    assert.ok(
      !shop.address.includes("確認できず"),
      `shop ${shop.name} has unconfirmed placeholder in address: ${shop.address}`,
    );
  }
});

test("unconfirmed shops do not assert honey availability", () => {
  for (const shop of shops) {
    if (shop.verificationStatus === "needs_confirmation") {
      assert.notEqual(
        shop.honeyStatus,
        "included",
        `shop ${shop.name} is needs_confirmation but has honeyStatus "included"`,
      );
      assert.notEqual(
        shop.honeyStatus,
        "available",
        `shop ${shop.name} is needs_confirmation but has honeyStatus "available"`,
      );
    }
  }
});

test("popular guide links exist and match qualifying shops", () => {
  const verifiedGuide = guides.find((g) => g.slug === "verified");
  assert.ok(verifiedGuide, "verified guide should exist");
  const verifiedShops = getShopsForGuide(verifiedGuide, shops);
  assert.ok(verifiedShops.length > 0, "verified shops should not be empty");

  const lunchGuide = guides.find((g) => g.slug === "lunch");
  assert.ok(lunchGuide, "lunch guide should exist");
  const lunchShops = getShopsForGuide(lunchGuide, shops);
  assert.ok(lunchShops.length > 0, "lunch shops should not be empty");

  // Major station guides exist
  const osakaStationGuide = guides.find((g) => g.station === "大阪駅");
  assert.ok(osakaStationGuide, "osaka station guide should exist");
  assert.ok(getShopsForGuide(osakaStationGuide, shops).length >= 2);
});
