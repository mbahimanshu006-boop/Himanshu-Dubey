import { ParkingSlot, VehicleSize, SlotStatus, Zone, SlotType } from "./types";

const ZONES: Zone[] = ["A", "B", "C", "D"];
const FLOORS = [1, 2, 3];
const SIZES: VehicleSize[] = ["XS", "S", "M", "L", "XL"];
const TYPES: SlotType[] = ["standard", "handicap", "ev-charging"];

export const VEHICLE_CONFIGS: Record<string, { size: VehicleSize; rate: number }> = {
  Motorcycle: { size: "XS", rate: 1 },
  "Compact Car": { size: "S", rate: 2 },
  "Sedan / SUV": { size: "M", rate: 3 },
  "Large SUV / Van": { size: "L", rate: 4 },
  "Truck / Commercial": { size: "XL", rate: 5 },
};

export function generateInitialSlots(): ParkingSlot[] {
  const slots: ParkingSlot[] = [];
  FLOORS.forEach((floor) => {
    ZONES.forEach((zone, zoneIdx) => {
      for (let i = 1; i <= 10; i++) {
        const id = `${zone}-${floor}${i.toString().padStart(2, "0")}`;
        const typeRand = Math.random();
        const type: SlotType = typeRand > 0.9 ? "handicap" : typeRand > 0.8 ? "ev-charging" : "standard";
        const size = SIZES[Math.floor(Math.random() * SIZES.length)];
        
        slots.push({
          id,
          zone,
          floor,
          size,
          status: Math.random() > 0.7 ? "occupied" : "available",
          type,
          distanceFromEntrance: Math.floor(Math.random() * 100) + 10,
          distanceFromElevator: Math.floor(Math.random() * 50) + 5,
          coordinate: {
            x: zoneIdx * 150 + (i % 5) * 30 + 20,
            y: floor * 100 + Math.floor(i / 5) * 50,
          },
        });
      }
    });
  });
  return slots;
}

export function findOptimalSlot(
  slots: ParkingSlot[],
  vehicleSize: VehicleSize,
  isEV: boolean,
  needsAccessibility: boolean
): ParkingSlot | null {
  const sizePriority: VehicleSize[] = ["XS", "S", "M", "L", "XL"];
  const minSizeIdx = sizePriority.indexOf(vehicleSize);

  const candidates = slots.filter((slot) => {
    if (slot.status !== "available") return false;
    
    // Size matching
    const slotSizeIdx = sizePriority.indexOf(slot.size);
    if (slotSizeIdx < minSizeIdx) return false;

    // Type matching
    if (needsAccessibility && slot.type !== "handicap") return false;
    if (!needsAccessibility && slot.type === "handicap") return false;
    
    if (isEV && slot.type !== "ev-charging" && slot.type !== "standard") return false;
    if (!isEV && slot.type === "ev-charging") return false;

    return true;
  });

  if (candidates.length === 0) return null;

  // Sorting logic: nearest to entrance, then nearest to elevator
  return candidates.sort((a, b) => {
    const distA = a.distanceFromEntrance + a.distanceFromElevator;
    const distB = b.distanceFromEntrance + b.distanceFromElevator;
    return distA - distB;
  })[0];
}

export function calculateFee(entryTime: string, rate: number): number {
  const start = new Date(entryTime).getTime();
  const end = new Date().getTime();
  const hours = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60)));
  return hours * rate;
}
