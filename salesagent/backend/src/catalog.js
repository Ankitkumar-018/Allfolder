const CATALOG = {
  SKU_AIRPODS_PRO2: { name: 'AirPods Pro 2nd Gen', max_capacity_per_unit: 1, plans: { STD: 249.0, CARE: 279.0 } },
  SKU_MESH_WIFI6: { name: 'AeroMesh Wi-Fi 6E Home Pack', max_capacity_per_unit: 2, plans: { STD: 399.0, PRO: 499.0 } },
  SKU_TEAM_HUB: { name: 'SyncHub Conference Bar', max_capacity_per_unit: 3, plans: { STD: 899.0, PRO: 1150.0 } },
};

// GET /api/catalog equivalent. `query` is informational only; we always return the full catalog.
function get_catalog_info(query = '') {
  return JSON.parse(JSON.stringify(CATALOG));
}

module.exports = { get_catalog_info };
