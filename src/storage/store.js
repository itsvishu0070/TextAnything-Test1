const vehicleStore = new Map();

export default {
  getVehicle: (id) => vehicleStore.get(id),
  saveVehicle: (id, data) => vehicleStore.set(id, data),
  getAll: () => Object.fromEntries(vehicleStore),
};
